import { Controller, Req } from '@nestjs/common';
import { TsRestHandler, tsRestHandler } from '@ts-rest/nest';
import { Prisma } from '@prisma/client';
import type { Request } from 'express';
import { contract, type TagsQuery } from '@devto/contract';
import { PrismaService } from '../prisma/prisma.service';
import { AUTH_COOKIE, AuthService } from '../auth/auth.service';
import { cleanHtml } from '../posts/clean-html';
import { toTags, type CountedTag } from './tags';

const MAX_TAGS = 100; // Forem TagsController: TAGS_LIMIT

// ?sort=... -> ORDER BY. dev.to's "trending" is a secret score; ours = most posts in the last 7 days.
const ORDER: Record<TagsQuery['sort'], Prisma.Sql> = {
  trending: Prisma.sql`COUNT(*) FILTER (WHERE "createdAt" > NOW() - INTERVAL '7 days') DESC, COUNT(*) DESC, t`,
  popular: Prisma.sql`COUNT(*) DESC, t`,
  alphabetical: Prisma.sql`t`,
};

@Controller()
export class TagsController {
  constructor(
    private prisma: PrismaService,
    private auth: AuthService,
  ) {}

  @TsRestHandler(contract.tags)
  handler(@Req() req: Request) {
    const me = () => this.auth.userFromToken(req.cookies[AUTH_COOKIE]);

    return tsRestHandler(contract.tags, {
      list: async ({ query }) => {
        const user = await me();
        // unnest turns a post with 3 tags into 3 rows; GROUP BY then counts the rows of each tag.
        // strpos(t, 'script') > 0 = "t contains script" (with an empty search it's true for every tag)
        const rows = await this.prisma.$queryRaw<CountedTag[]>`
          SELECT t AS "name", COUNT(*)::int AS "postsCount"
          FROM "Post", unnest("tags") AS t
          WHERE "published" = true AND strpos(t, ${query.q.toLowerCase()}) > 0
          GROUP BY t
          ORDER BY ${ORDER[query.sort]}
          LIMIT ${MAX_TAGS + 1}`; // 1 extra: if it exists, there are more
        return {
          status: 200,
          body: {
            tags: await toTags(this.prisma, rows.slice(0, MAX_TAGS), user?.id),
            hasMore: rows.length > MAX_TAGS,
          },
        };
      },

      get: async ({ params }) => {
        const name = params.name.toLowerCase();
        const [user, details, postsCount] = await Promise.all([
          me(),
          this.prisma.tag.findUnique({ where: { name } }),
          this.prisma.post.count({ where: { published: true, tags: { has: name } } }),
        ]);
        if (!details && postsCount === 0) return { status: 404, body: { message: 'Tag not found' } };

        const [tag] = await toTags(this.prisma, [{ name, postsCount }], user?.id);
        return {
          status: 200,
          body: { ...tag, rulesHtml: details?.rulesHtml ? cleanHtml(details.rulesHtml) : null },
        };
      },

      follow: async ({ body }) => {
        const user = await me();
        if (!user) return { status: 401, body: { message: 'Log in to follow tags' } };
        if (user.banned) return { status: 403, body: { message: 'Your account is banned' } };

        const pair = { userId: user.id, tagName: body.name };
        if (body.verb === 'unfollow') {
          await this.prisma.tagFollow.deleteMany({ where: pair });
          return { status: 200, body: { following: false } };
        }

        // only real tags: in the Tag table, or used by at least one post
        const [details, post] = await Promise.all([
          this.prisma.tag.findUnique({ where: { name: body.name } }),
          this.prisma.post.findFirst({ where: { published: true, tags: { has: body.name } }, select: { id: true } }),
        ]);
        if (!details && !post) return { status: 404, body: { message: 'Tag not found' } };

        await this.prisma.tagFollow.upsert({ where: { userId_tagName: pair }, create: pair, update: {} });
        return { status: 200, body: { following: true } };
      },
    });
  }
}