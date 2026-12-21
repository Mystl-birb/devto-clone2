import { Controller, Req } from '@nestjs/common';
import { TsRestHandler, tsRestHandler } from '@ts-rest/nest';
import type { Request } from 'express';
import { contract, REACTION_CATEGORIES, type ReactionCategory } from '@devto/contract';
import { PrismaService } from '../prisma/prisma.service';
import { AUTH_COOKIE, AuthService } from '../auth/auth.service';

@Controller()
export class ReactionsController {
  constructor(
    private prisma: PrismaService,
    private auth: AuthService,
  ) {}

  // GET /api/reactions?postId=...: the numbers under each button, and which ones YOU picked
  @TsRestHandler(contract.reactions.get)
  get(@Req() req: Request) {
    return tsRestHandler(contract.reactions.get, async ({ query }) => {
      const post = await this.prisma.post.findUnique({
        where: { id: query.postId },
        select: { id: true, devtoReactions: true },
      });
      if (!post) return { status: 404, body: { message: 'Post not found' } };

      // groupBy = SQL "GROUP BY": one row per category, e.g. { category: 'like', _count: { _all: 3 } }
      const groups = await this.prisma.reaction.groupBy({
        by: ['category'],
        where: { postId: post.id },
        _count: { _all: true },
      });

      // imported posts start from dev.to's numbers; our users' reactions are added on top
      const devto = (post.devtoReactions ?? {}) as Partial<Record<ReactionCategory, number>>;
      const counts = {} as Record<ReactionCategory, number>;
      for (const category of REACTION_CATEGORIES) {
        const ours = groups.find((g) => g.category === category)?._count._all ?? 0;
        counts[category] = (devto[category] ?? 0) + ours;
      }

      // logged out = no cookie = nothing is "yours"
      const user = await this.auth.userFromToken(req.cookies[AUTH_COOKIE]);
      const mine = user
        ? await this.prisma.reaction.findMany({
            where: { postId: post.id, userId: user.id },
            select: { category: true },
          })
        : [];

      return { status: 200, body: { counts, mine: mine.map((r) => r.category) } };
    });
  }

  // POST /api/reactions { postId, category }: click once = add, click again = remove
  @TsRestHandler(contract.reactions.toggle)
  toggle(@Req() req: Request) {
    return tsRestHandler(contract.reactions.toggle, async ({ body }) => {
      const user = await this.auth.userFromToken(req.cookies[AUTH_COOKIE]);
      if (!user) return { status: 401, body: { message: 'Log in to react' } };
      if (user.banned) return { status: 403, body: { message: 'Your account is banned' } };

      const post = await this.prisma.post.findUnique({ where: { id: body.postId } });
      if (!post || !post.published) return { status: 404, body: { message: 'Post not found' } }; // drafts have no reactions

      // the @@unique([userId, postId, category]) in schema.prisma gives us this lookup by all 3 columns
      const key = { userId_postId_category: { userId: user.id, postId: post.id, category: body.category } };
      const existing = await this.prisma.reaction.findUnique({ where: key });

      // reactionsCount (what the feed shows and sorts by) counts reactions, not saves
      const counted = body.category !== 'readinglist';
      const change = existing ? { decrement: 1 } : { increment: 1 };

      // $transaction([...]) = all of these happen, or none of them (no count without its row)
      await this.prisma.$transaction([
        existing
          ? this.prisma.reaction.delete({ where: key })
          : this.prisma.reaction.create({ data: { userId: user.id, postId: post.id, category: body.category } }),
        ...(counted ? [this.prisma.post.update({ where: { id: post.id }, data: { reactionsCount: change } })] : []),
      ]);

      // 18: ONE "reacted to your post" notification per post (Forem Reactions::Send aggregates them). Saves don't notify.
      if (counted && post.authorId !== user.id) {
        const where = { userId: post.authorId, postId: post.id, type: 'reaction' as const };
        const notification = await this.prisma.notification.findFirst({ where, select: { id: true } });
        if (!existing) {
          // a new reaction: unread again and back on top
          if (notification) {
            await this.prisma.notification.update({ where: { id: notification.id }, data: { read: false, notifiedAt: new Date() } });
          } else {
            await this.prisma.notification.create({ data: where });
          }
        } else if (notification) {
          // a removed reaction: if no one else's reactions are left, the notification goes too
          const left = await this.prisma.reaction.count({
            where: { postId: post.id, category: { not: 'readinglist' }, userId: { not: post.authorId } },
          });
          if (left === 0) await this.prisma.notification.delete({ where: { id: notification.id } });
        }
      }

      return { status: 200, body: { result: existing ? 'destroy' : 'create', category: body.category } };
    });
  }
}