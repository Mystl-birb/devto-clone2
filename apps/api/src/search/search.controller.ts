import { Controller, Req } from '@nestjs/common';
import { TsRestHandler, tsRestHandler } from '@ts-rest/nest';
import { Prisma } from '@prisma/client';
import type { Request } from 'express';
import { contract, type SearchSort } from '@devto/contract';
import { PrismaService } from '../prisma/prisma.service';
import { AUTH_COOKIE, AuthService } from '../auth/auth.service';
import { CARD_SELECT, toCards } from '../posts/cards';
import { plainTitle } from '../comments/plain-title';

const MAX_RESULTS = 60;
const PERSON = { username: true, name: true, avatarUrl: true } as const;

// ?sort=... -> ORDER BY. ts_rank = how well a row fits the words (title > tags > body)
const POST_ORDER: Record<SearchSort, Prisma.Sql> = {
  relevance: Prisma.sql`ts_rank("search", query) DESC, "reactionsCount" DESC`,
  newest: Prisma.sql`"createdAt" DESC`,
  oldest: Prisma.sql`"createdAt" ASC`,
};
const COMMENT_ORDER: Record<SearchSort, Prisma.Sql> = {
  relevance: Prisma.sql`ts_rank(c."search", query) DESC, c."likesCount" DESC`,
  newest: Prisma.sql`c."createdAt" DESC`,
  oldest: Prisma.sql`c."createdAt" ASC`,
};
const PEOPLE_ORDER: Record<SearchSort, Prisma.UserOrderByWithRelationInput[]> = {
  relevance: [{ posts: { _count: 'desc' } }, { username: 'asc' }], // most posts first
  newest: [{ createdAt: 'desc' }],
  oldest: [{ createdAt: 'asc' }],
};

type Id = { id: string };

// findMany({ id: { in: [...] } }) forgets the order of the ids, so put the rows back in it
function inOrder<T extends Id>(ids: Id[], rows: T[]): T[] {
  const byId = new Map(rows.map((r) => [r.id, r] as const));
  return ids.map(({ id }) => byId.get(id)).filter((r): r is T => r !== undefined);
}

@Controller()
export class SearchController {
  constructor(
    private prisma: PrismaService,
    private auth: AuthService,
  ) {}

  @TsRestHandler(contract.search)
  handler(@Req() req: Request) {
    const me = () => this.auth.userFromToken(req.cookies[AUTH_COOKIE]);

    return tsRestHandler(contract.search, {
      posts: async ({ query: { q, sort, mine } }) => {
        const user = mine ? await me() : null;
        if (mine && !user) return { status: 200, body: { posts: [] } };
        const onlyMine = user ? Prisma.sql`AND "authorId" = ${user.id}` : Prisma.empty;

        // 1) which posts, in which order?  @@ = "matches"
        const ids = await this.prisma.$queryRaw<Id[]>`
          SELECT "id" FROM "Post", websearch_to_tsquery('english', ${q}) AS query
          WHERE "published" = true AND "search" @@ query ${onlyMine}
          ORDER BY ${POST_ORDER[sort]}
          LIMIT ${MAX_RESULTS}`;
        // 2) load what the cards need
        const rows = await this.prisma.post.findMany({ where: { id: { in: ids.map((r) => r.id) } }, select: CARD_SELECT });
        return { status: 200, body: { posts: await toCards(this.prisma, inOrder(ids, rows)) } };
      },

      people: async ({ query: { q, sort } }) => {
        const words = q.split(/\s+/).filter(Boolean); // "ben  halpern" -> ['ben', 'halpern']
        if (words.length === 0) return { status: 200, body: { people: [] } }; // no words would match everybody

        const myId = (await me())?.id ?? ''; // '' = logged out: matches no follow
        const users = await this.prisma.user.findMany({
          where: {
            banned: false,
            // EVERY word must be in the name OR in the username
            AND: words.map((w) => ({
              OR: [
                { name: { contains: w, mode: 'insensitive' as const } },
                { username: { contains: w, mode: 'insensitive' as const } },
              ],
            })),
          },
          orderBy: PEOPLE_ORDER[sort],
          take: MAX_RESULTS,
          select: {
            ...PERSON,
            followers: { where: { followerId: myId }, select: { followerId: true } }, // my follow of them: 0 or 1 row
            following: { where: { followedId: myId }, select: { followedId: true } }, // their follow of me: 0 or 1 row
          },
        });
        return {
          status: 200,
          body: {
            people: users.map(({ followers, following, ...person }) => ({
              ...person,
              following: followers.length > 0,
              followsMe: following.length > 0,
            })),
          },
        };
      },

      comments: async ({ query: { q, sort } }) => {
        const ids = await this.prisma.$queryRaw<Id[]>`
          SELECT c."id"
          FROM "Comment" c
          JOIN "Post" p ON p."id" = c."postId",
          websearch_to_tsquery('english', ${q}) AS query
          WHERE p."published" = true AND c."deleted" = false AND c."authorId" IS NOT NULL AND c."search" @@ query
          ORDER BY ${COMMENT_ORDER[sort]}
          LIMIT ${MAX_RESULTS}`;
        const rows = await this.prisma.comment.findMany({
          where: { id: { in: ids.map((r) => r.id) } },
          select: {
            id: true,
            devtoIdCode: true,
            bodyHtml: true,
            author: { select: PERSON },
            post: { select: { slug: true, author: { select: { username: true } } } },
          },
        });
        return {
          status: 200,
          body: {
            comments: inOrder(ids, rows).map((c) => ({
              id: c.id,
              path: `/${c.post.author.username}/${c.post.slug}#comment-${c.devtoIdCode ?? c.id}`,
              title: plainTitle(c.bodyHtml),
              author: c.author!, // ! = never null, the SQL skipped those
            })),
          },
        };
      },
    });
  }
}