import { Controller, Req } from '@nestjs/common';
import { TsRestHandler, tsRestHandler } from '@ts-rest/nest';
import { Prisma } from '@prisma/client';
import type { Request } from 'express';
import { contract, type DashboardQuery } from '@devto/contract';
import { PrismaService } from '../prisma/prisma.service';
import { AUTH_COOKIE, AuthService } from '../auth/auth.service';
import { countTags, toTags } from '../tags/tags';

const MAX_POSTS = 100;
const MAX_PEOPLE = 200;
const PERSON = { username: true, name: true, avatarUrl: true } satisfies Prisma.UserSelect;

// ?sort=... -> ORDER BY 
const ORDER: Record<DashboardQuery['sort'], Prisma.PostOrderByWithRelationInput> = {
  'creation-desc': { createdAt: 'desc' },
  'reactions-desc': { reactionsCount: 'desc' },
  'comments-desc': { commentsCount: 'desc' },
};

@Controller()
export class DashboardController {
  constructor(
    private prisma: PrismaService,
    private auth: AuthService,
  ) {}

  @TsRestHandler(contract.dashboard)
  handler(@Req() req: Request) {
    const me = () => this.auth.userFromToken(req.cookies[AUTH_COOKIE]);

    return tsRestHandler(contract.dashboard, {
      counts: async () => {
        const user = await me();
        if (!user) return { status: 401, body: { message: 'Log in to see your dashboard' } };

        const [posts, followers, followingUsers, followingTags] = await Promise.all([
          this.prisma.post.count({ where: { authorId: user.id, typeOf: 'full_post' } }), // drafts too, no quickies
          this.prisma.follow.count({ where: { followedId: user.id, follower: { banned: false } } }),
          this.prisma.follow.count({ where: { followerId: user.id } }),
          this.prisma.tagFollow.count({ where: { userId: user.id } }),
        ]);
        return { status: 200, body: { username: user.username, posts, followers, followingUsers, followingTags } };
      },

      tags: async () => {
        const user = await me();
        if (!user) return { status: 401, body: { message: 'Log in to see your dashboard' } };

        const follows = await this.prisma.tagFollow.findMany({
          where: { userId: user.id },
          orderBy: { createdAt: 'desc' },
          select: { tagName: true },
        });
        const rows = await countTags(this.prisma, follows.map((f) => f.tagName));
        return { status: 200, body: { tags: await toTags(this.prisma, rows, user.id) } };
      },

      posts: async ({ query }) => {
        const user = await me();
        if (!user) return { status: 401, body: { message: 'Log in to see your dashboard' } };

        const mine: Prisma.PostWhereInput = {
          authorId: user.id,
          typeOf: query.state === 'status' ? 'status' : 'full_post',
        };
        const [rows, totals] = await Promise.all([
          this.prisma.post.findMany({
            where: {
              ...mine,
              published: query.filter === 'all' ? undefined : query.filter === 'published', // undefined = don't filter
              title: query.q ? { contains: query.q, mode: 'insensitive' } : undefined, // SQL: ILIKE '%q%'
            },
            orderBy: ORDER[query.sort],
            take: MAX_POSTS,
            select: {
              id: true, title: true, slug: true, published: true,
              reactionsCount: true, commentsCount: true, createdAt: true, editedAt: true,
            },
          }),
          // the totals ignore the search and the tabs, like dev.to
          this.prisma.post.aggregate({ where: mine, _sum: { reactionsCount: true, commentsCount: true } }),
        ]);

        return {
          status: 200,
          body: {
            username: user.username,
            posts: rows.map((p) => ({
              ...p,
              createdAt: p.createdAt.toISOString(),
              editedAt: p.editedAt?.toISOString() ?? null,
            })),
            totals: {
              reactions: totals._sum.reactionsCount ?? 0, // the SUM of no rows is NULL
              comments: totals._sum.commentsCount ?? 0,
            },
          },
        };
      },

      people: async ({ params }) => {
        const user = await me();
        if (!user) return { status: 401, body: { message: 'Log in to see your dashboard' } };

        if (params.list === 'followers') {
          const rows = await this.prisma.follow.findMany({
            where: { followedId: user.id, follower: { banned: false } },
            orderBy: { createdAt: 'desc' },
            take: MAX_PEOPLE,
            select: { follower: { select: PERSON } },
          });
          return { status: 200, body: { people: rows.map((r) => r.follower) } };
        }

        const rows = await this.prisma.follow.findMany({
          where: { followerId: user.id },
          orderBy: { createdAt: 'desc' },
          take: MAX_PEOPLE,
          select: { followed: { select: PERSON } },
        });
        return { status: 200, body: { people: rows.map((r) => r.followed) } };
      },
    });
  }
}