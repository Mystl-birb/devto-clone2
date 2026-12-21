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
  editedAt: true,
  author: { select: { username: true, name: true, avatarUrl: true } },
  likesCount: true,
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
  editedAt: Date | null;
  author: { username: string; name: string; avatarUrl: string | null } | null; // null = deleted comment
  likesCount: number;
};

// One database row -> what the API sends (list and create both use it)
function toComment(row: Row, liked = false): Comment {
  return {
    id: row.id,
    code: row.devtoIdCode ?? row.id,
    parentId: row.parentId,
    deleted: row.deleted,
    bodyHtml: row.deleted ? '' : cleanHtml(row.bodyHtml), // a deleted comment shows no text
    createdAt: row.createdAt.toISOString(),
    editedAt: row.editedAt?.toISOString() ?? null,
    author: row.deleted ? null : row.author, // deleted: no name or picture (the page shows "Comment deleted")
    likesCount: row.likesCount,
    liked, // = liked: liked (Python: same as passing liked=liked)};
}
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
  list(@Req() req: Request) {
    return tsRestHandler(contract.comments.list, async ({ query }) => {
            const post = await this.prisma.post.findUnique({ where: { id: query.postId }, select: { id: true } });
      if (!post) return { status: 404, body: { message: 'Post not found' } };

      const rows: Row[] = await this.prisma.comment.findMany({ where: { postId: post.id }, select: SELECT });
      
      // which of these comments YOU liked (an empty set when logged out)
      const user = await this.auth.userFromToken(req.cookies[AUTH_COOKIE]);
      const mine = user
        ? await this.prisma.commentReaction.findMany({
            where: { userId: user.id, comment: { postId: post.id } },
            select: { commentId: true },
          })
        : [];

      const liked = new Set(mine.map((r) => r.commentId));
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
            const score = (row: Row) => row.likesCount + Math.floor(countBelow(row.id) / 2) + bonus(row);

      // Forem's "Top" order: score high -> low on every level (equal scores: oldest first)
            // Forem Comments::Tree build_sort_query: top = score DESC, latest = created_at DESC, oldest = created_at ASC.
      // The same order on every level (replies too).

      const compare = {
        top: (a: Row, b: Row) => score(b) - score(a) || a.createdAt.getTime() - b.createdAt.getTime(),
        latest: (a: Row, b: Row) => b.createdAt.getTime() - a.createdAt.getTime(),
        oldest: (a: Row, b: Row) => a.createdAt.getTime() - b.createdAt.getTime(),
      }[query.sort];

      // Walk the tree depth-first: a comment, then its replies, then the next comment...
      const ordered: Row[] = [];
      const walk = (list: Row[]) => {
        for (const row of [...list].sort(compare)) {
          ordered.push(row);
          walk(replies.get(row.id) ?? []);
        }
      };
      walk((replies.get('root') ?? []).sort(compare).slice(0, query.limit)); // only the first `limit` top-level ones

      return { status: 200, body: { comments: ordered.map((row) => toComment(row, liked.has(row.id))) } };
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
        const post = await this.prisma.post.findUnique({ where: { id: body.postId }, select: { id: true, published: true, authorId: true } });
      if (!post || !post.published) return { status: 404, body: { message: 'Post not found' } };

      // Forem body_has_content: only spaces/new lines = empty
      if (!body.bodyMarkdown.trim()) return { status: 422, body: { message: "Comment can't be blank" } };

      // a reply: its parent must be on the same post and not deleted (Forem parent_not_deleted)
            // a reply: its parent must be on the same post and not deleted (Forem parent_not_deleted)
      let parentAuthorId: string | null = null; // 18: the parent's author gets a notification
      if (body.parentId) {
        const parent = await this.prisma.comment.findUnique({
          where: { id: body.parentId },
          select: { postId: true, deleted: true, authorId: true },
        });
        if (!parent || parent.postId !== post.id) return { status: 404, body: { message: 'Comment not found' } };
        if (parent.deleted) return { status: 422, body: { message: 'You cannot reply to a deleted comment' } };
        parentAuthorId = parent.authorId;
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
            likesCount: 1,
            reactions: { create: { userId: user.id } }, // nested create: the like row in the same query
          },
          select: SELECT,
        }),
        this.prisma.post.update({ where: { id: post.id }, data: { commentsCount: { increment: 1 } } }),
      ]);
      
      // 18: notify the post's author + the parent comment's author, never yourself (Forem NewComment::Send).
      // A Set = if both are the same person, they get ONE notification.
      const receivers = new Set([post.authorId, parentAuthorId].filter((id): id is string => !!id && id !== user.id));
      if (receivers.size) {
        await this.prisma.notification.createMany({
          data: [...receivers].map((userId) => ({ type: 'comment' as const, userId, postId: post.id, commentId: row.id })),
        });
      }

      return { status: 201, body: toComment(row, true) };
    });
  }
    // GET /api/comments/:username/:code/source: the edit and delete pages. Only the author may open them.
  @TsRestHandler(contract.comments.source)
  source(@Req() req: Request) {
    return tsRestHandler(contract.comments.source, async ({ params }) => {
      const user = await this.auth.userFromToken(req.cookies[AUTH_COOKIE]);
      if (!user) return { status: 401, body: { message: 'Log in to edit' } };

      // the code is dev.to's id_code for imported comments, our own id for the rest (like toComment's `code`)
      const comment = await this.prisma.comment.findFirst({
        where: { author: { username: params.username }, OR: [{ id: params.code }, { devtoIdCode: params.code }] },
        select: {
          id: true,
          devtoIdCode: true,
          authorId: true,
          deleted: true,
          bodyMarkdown: true,
          bodyHtml: true,
          post: { select: { slug: true, author: { select: { username: true } } } },
        },
      });
      if (!comment || comment.deleted) return { status: 404, body: { message: 'Comment not found' } };
      if (comment.authorId !== user.id) return { status: 403, body: { message: 'You can only edit your own comments' } };

      return {
        status: 200,
        body: {
          id: comment.id,
          code: comment.devtoIdCode ?? comment.id,
          bodyMarkdown: comment.bodyMarkdown ?? '',
          bodyHtml: cleanHtml(comment.bodyHtml),
          postPath: `/${comment.post.author.username}/${comment.post.slug}`,
        },
      };
    });
  }

  // PATCH /api/comments/:id { bodyMarkdown }: save an edit (Forem CommentPolicy#edit?: the author only)
  @TsRestHandler(contract.comments.update)
  update(@Req() req: Request) {
    return tsRestHandler(contract.comments.update, async ({ params, body }) => {
      const user = await this.auth.userFromToken(req.cookies[AUTH_COOKIE]);
      if (!user) return { status: 401, body: { message: 'Log in to edit' } };
      if (user.banned) return { status: 403, body: { message: 'Your account is banned' } };

      const comment = await this.prisma.comment.findUnique({
        where: { id: params.id },
        select: {
          id: true,
          devtoIdCode: true,
          authorId: true,
          deleted: true,
          post: { select: { slug: true, author: { select: { username: true } } } },
        },
      });
      if (!comment || comment.deleted) return { status: 404, body: { message: 'Comment not found' } };
      if (comment.authorId !== user.id) return { status: 403, body: { message: 'You can only edit your own comments' } };
      if (!body.bodyMarkdown.trim()) return { status: 422, body: { message: "Comment can't be blank" } };

      await this.prisma.comment.update({
        where: { id: comment.id },
        data: {
          bodyMarkdown: body.bodyMarkdown,
          bodyHtml: renderMarkdown(body.bodyMarkdown),
          editedAt: new Date(), // Forem sets edited_at -> "Edited on ..."
        },
      });
      return {
        status: 200,
        body: { postPath: `/${comment.post.author.username}/${comment.post.slug}`, code: comment.devtoIdCode ?? comment.id },
      };
    });
  }

  // DELETE /api/comments/:id. Forem: no replies -> the row is deleted; with replies -> marked deleted, so the
  // replies keep their place under a "Comment deleted" box. Either way the post has one comment less.
  @TsRestHandler(contract.comments.remove)
  remove(@Req() req: Request) {
    return tsRestHandler(contract.comments.remove, async ({ params }) => {
      const user = await this.auth.userFromToken(req.cookies[AUTH_COOKIE]);
      if (!user) return { status: 401, body: { message: 'Log in to delete' } };

      const comment = await this.prisma.comment.findUnique({
        where: { id: params.id },
        select: {
          id: true,
          authorId: true,
          deleted: true,
          postId: true,
          post: { select: { slug: true, author: { select: { username: true } } } },
        },
      });
      if (!comment || comment.deleted) return { status: 404, body: { message: 'Comment not found' } };
      if (comment.authorId !== user.id) return { status: 403, body: { message: 'You can only delete your own comments' } };

      const replies = await this.prisma.comment.count({ where: { parentId: comment.id } });
      await this.prisma.$transaction([
        replies > 0
          ? this.prisma.comment.update({ where: { id: comment.id }, data: { deleted: true } })
          : this.prisma.comment.delete({ where: { id: comment.id } }),
        this.prisma.post.update({ where: { id: comment.postId }, data: { commentsCount: { decrement: 1 } } }),
      ]);
      return { status: 200, body: { postPath: `/${comment.post.author.username}/${comment.post.slug}` } };
    });
  }

    // POST /api/comments/:id/like: a toggle. Not liked yet -> add the like (+1); already liked -> remove it (-1)
  @TsRestHandler(contract.comments.like)
  like(@Req() req: Request) {
    return tsRestHandler(contract.comments.like, async ({ params }) => {
      const user = await this.auth.userFromToken(req.cookies[AUTH_COOKIE]);
      if (!user) return { status: 401, body: { message: 'Log in to like' } };
      if (user.banned) return { status: 403, body: { message: 'Your account is banned' } };

      const comment = await this.prisma.comment.findUnique({ where: { id: params.id }, select: { id: true, deleted: true } });
      if (!comment || comment.deleted) return { status: 404, body: { message: 'Comment not found' } };

      const existing = await this.prisma.commentReaction.findUnique({
        where: { userId_commentId: { userId: user.id, commentId: comment.id } }, // the @@unique pair
        select: { id: true },
      });
      // both or neither: the like row AND the saved count
      const [, updated] = await this.prisma.$transaction([
        existing
          ? this.prisma.commentReaction.delete({ where: { id: existing.id } })
          : this.prisma.commentReaction.create({ data: { userId: user.id, commentId: comment.id } }),
        this.prisma.comment.update({
          where: { id: comment.id },
          data: { likesCount: existing ? { decrement: 1 } : { increment: 1 } },
          select: { likesCount: true },
        }),
      ]);
      const result = existing ? ('destroy' as const) : ('create' as const);
      return { status: 200, body: { result, likesCount: updated.likesCount } };
    });
  }

}