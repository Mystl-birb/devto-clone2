import { Controller, Req } from '@nestjs/common';
import { TsRestHandler, tsRestHandler } from '@ts-rest/nest';
import type { Request } from 'express';
import { contract, type Comment } from '@devto/contract';
import { PrismaService } from '../prisma/prisma.service';
import { AUTH_COOKIE, AuthService } from '../auth/auth.service';
import { cleanHtml } from '../posts/clean-html';
import { renderMarkdown } from '../posts/markdown';

// The columns we load for a comment. The list and a new comment use the same ones.
const SELECT = {
  id: true,
  devtoIdCode: true,
  parentId: true,
  bodyHtml: true,
  bodyMarkdown: true,
  deleted: true,
  createdAt: true,
  author: { select: { username: true, name: true, avatarUrl: true } },
} as const;

// What we load for each comment (one query for the whole post)
type Row = {
  id: string;
  devtoIdCode: string | null;
  parentId: string | null;
  bodyHtml: string;
  bodyMarkdown: string | null;
  deleted: boolean;
  createdAt: Date;
  author: { username: string; name: string; avatarUrl: string | null } | null; // null = deleted comment
};

// One database row -> what the API sends (list and create both use it)
function toComment(row: Row): Comment {
  return {
    id: row.id,
    code: row.devtoIdCode ?? row.id,
    parentId: row.parentId,
    deleted: row.deleted,
    bodyHtml: row.deleted ? '' : cleanHtml(row.bodyHtml), // a deleted comment shows no text
    createdAt: row.createdAt.toISOString(),
    author: row.author,
  };
}

// Forem's BlackBox.comment_quality_score: reaction points + half the replies below it + a bonus for
// long comments (> 200 characters: +2) and comments with code (+1). Likes come in a later lesson.
// Imported comments have no Markdown, so their text/HTML stands in for it.
function bonus(row: Row) {
  const text = row.bodyMarkdown ?? row.bodyHtml.replace(/<[^>]*>/g, '');
  const hasCode = row.bodyMarkdown ? row.bodyMarkdown.includes('`') : row.bodyHtml.includes('<code');
  return (text.length > 200 ? 2 : 0) + (hasCode ? 1 : 0);
}

@Controller()
export class CommentsController {
  constructor(
    private prisma: PrismaService,
    private auth: AuthService,
  ) {}

  // GET /api/comments?postId=...&limit=10
  @TsRestHandler(contract.comments.list)
  list() {
    return tsRestHandler(contract.comments.list, async ({ query }) => {
      const post = await this.prisma.post.findUnique({ where: { id: query.postId }, select: { id: true } });
      if (!post) return { status: 404, body: { message: 'Post not found' } };

      const rows: Row[] = await this.prisma.comment.findMany({ where: { postId: post.id }, select: SELECT });

      // parent id -> its replies (like a Python defaultdict(list)). Top-level comments go under "root".
      const replies = new Map<string, Row[]>();
      for (const row of rows) {
        const key = row.parentId ?? 'root';
        replies.set(key, [...(replies.get(key) ?? []), row]);
      }

      // how many comments are below this one (replies, their replies, ...). Memo = count each one once
      const below = new Map<string, number>();
      const countBelow = (id: string): number => {
        if (!below.has(id)) {
          const kids = replies.get(id) ?? [];
          below.set(id, kids.reduce((sum, kid) => sum + 1 + countBelow(kid.id), 0));
        }
        return below.get(id)!;
      };
      const score = (row: Row) => Math.floor(countBelow(row.id) / 2) + bonus(row);

      // Forem's "Top" order: score high -> low on every level (equal scores: oldest first)
      const best = (a: Row, b: Row) => score(b) - score(a) || a.createdAt.getTime() - b.createdAt.getTime();

      // Walk the tree depth-first: a comment, then its replies, then the next comment...
      const ordered: Row[] = [];
      const walk = (list: Row[]) => {
        for (const row of [...list].sort(best)) {
          ordered.push(row);
          walk(replies.get(row.id) ?? []);
        }
      };
      walk((replies.get('root') ?? []).sort(best).slice(0, query.limit)); // only the first `limit` top-level ones

      return { status: 200, body: { comments: ordered.map(toComment) } };
    });
  }

  // POST /api/comments { postId, parentId, bodyMarkdown }: write a comment or a reply.
  // The checks are Forem's (comment.rb validations); the error texts are ours.
  @TsRestHandler(contract.comments.create)
  create(@Req() req: Request) {
    return tsRestHandler(contract.comments.create, async ({ body }) => {
      const user = await this.auth.userFromToken(req.cookies[AUTH_COOKIE]);
      if (!user) return { status: 401, body: { message: 'Log in to comment' } };
      if (user.banned) return { status: 403, body: { message: 'Your account is banned' } };

      // Forem: no comments on drafts
      const post = await this.prisma.post.findUnique({ where: { id: body.postId }, select: { id: true, published: true } });
      if (!post || !post.published) return { status: 404, body: { message: 'Post not found' } };

      // Forem body_has_content: only spaces/new lines = empty
      if (!body.bodyMarkdown.trim()) return { status: 422, body: { message: "Comment can't be blank" } };

      // a reply: its parent must be on the same post and not deleted (Forem parent_not_deleted)
      if (body.parentId) {
        const parent = await this.prisma.comment.findUnique({
          where: { id: body.parentId },
          select: { postId: true, deleted: true },
        });
        if (!parent || parent.postId !== post.id) return { status: 404, body: { message: 'Comment not found' } };
        if (parent.deleted) return { status: 422, body: { message: 'You cannot reply to a deleted comment' } };
      }

      // Forem: the same text by the same person in the same spot = a double click, not a new comment
      const duplicate = await this.prisma.comment.findFirst({
        where: { postId: post.id, parentId: body.parentId, authorId: user.id, bodyMarkdown: body.bodyMarkdown },
        select: { id: true },
      });
      if (duplicate) return { status: 422, body: { message: 'You already posted this comment' } };

      // both or neither: the comment AND the post's count (shown as "Top comments (N)" and on feed cards)
      const [row] = await this.prisma.$transaction([
        this.prisma.comment.create({
          data: {
            postId: post.id,
            parentId: body.parentId,
            authorId: user.id,
            bodyMarkdown: body.bodyMarkdown,
            bodyHtml: renderMarkdown(body.bodyMarkdown), // the same Markdown -> safe HTML as posts
          },
          select: SELECT,
        }),
        this.prisma.post.update({ where: { id: post.id }, data: { commentsCount: { increment: 1 } } }),
      ]);

      return { status: 201, body: toComment(row) };
    });
  }
}