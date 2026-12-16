import { Controller } from '@nestjs/common';
import { TsRestHandler, tsRestHandler } from '@ts-rest/nest';
import { contract, type FeedSort } from '@devto/contract';
import type { Post as PostRow, User } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { cleanHtml } from './clean-html';

const PAGE_SIZE = 20;
const TOP_DAYS = 7; // "Top" = most reactions in the last 7 days (dev.to's /top/week)

// DB row -> what a card needs (never the author's email!). Used by the feed AND the post page.
function toCard(p: PostRow & { author: User }) {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    tags: p.tags,
    coverImageUrl: p.coverImageUrl,
    readingTime: p.readingTime,
    reactionsCount: p.reactionsCount,
    commentsCount: p.commentsCount,
    createdAt: p.createdAt.toISOString(),
    author: {
      username: p.author.username,
      name: p.author.name,
      avatarUrl: p.author.avatarUrl,
    },
  };
}

@Controller()
export class PostsController {
  constructor(private prisma: PrismaService) {}

  @TsRestHandler(contract.posts.list)
  list() {
    return tsRestHandler(contract.posts.list, async ({ query }) => {
      const skip = (query.page - 1) * PAGE_SIZE; // page 1 skips 0, page 2 skips 20...
      const take = PAGE_SIZE + 1; // ask for 1 extra: if it exists, there is a next page

      const posts =
        query.sort === 'relevant' ? await this.relevantPage(skip, take) : await this.simplePage(query.sort, skip, take);

      return {
        status: 200,
        body: {
          hasMore: posts.length > PAGE_SIZE,
          posts: posts.slice(0, PAGE_SIZE).map(toCard),
        },
      };
    });
  }

  // One full post: /api/posts/:username/:slug
  @TsRestHandler(contract.posts.get)
  get() {
    return tsRestHandler(contract.posts.get, async ({ params }) => {
      const post = await this.prisma.post.findFirst({
        // the slug AND the author's username must match (like dev.to's /username/slug)
        where: { slug: params.slug, author: { username: params.username } },
        include: { author: true },
      });
      if (!post) return { status: 404, body: { message: 'Post not found' } };

      return {
        status: 200,
        body: { ...toCard(post), bodyHtml: cleanHtml(post.bodyHtml) },
      };
    });
  }

  // "latest" and "top" are plain sorts, so Prisma can do them directly
  private simplePage(sort: Exclude<FeedSort, 'relevant'>, skip: number, take: number) {
    const weekAgo = new Date(Date.now() - TOP_DAYS * 24 * 60 * 60 * 1000);
    return this.prisma.post.findMany({
      where: sort === 'top' ? { createdAt: { gte: weekAgo } } : {}, // gte = "greater than or equal" (>=)
      orderBy:
        sort === 'top'
          ? [{ reactionsCount: 'desc' }, { createdAt: 'desc' }] // most reactions; ties -> newer first
          : [{ createdAt: 'desc' }, { id: 'desc' }], // newest first; id breaks exact-time ties
      skip,
      take,
      include: { author: true }, // also load the User row for each post (a JOIN)
    });
  }

  // "relevant" = a "hot" score: engagement pushes a post up, age pulls it down.
  //   score = (reactions + 2 * comments) / (hoursOld + 2) ^ 1.8
  // Same idea as Hacker News. Prisma can't sort by a formula, so step 1 is raw SQL.
  private async relevantPage(skip: number, take: number) {
    // Step 1: let Postgres compute the score and give us just the ids, in order
    const rows = await this.prisma.$queryRaw<{ id: string }[]>`
      SELECT "id" FROM "Post"
      ORDER BY
        ("reactionsCount" + 2 * "commentsCount")
          / POWER(EXTRACT(EPOCH FROM (NOW() - "createdAt")) / 3600 + 2, 1.8) DESC,
        "createdAt" DESC
      LIMIT ${take} OFFSET ${skip}`;
    const ids = rows.map((r) => r.id);

    // Step 2: load those posts with their authors (Prisma returns them in random order)
    const posts = await this.prisma.post.findMany({ where: { id: { in: ids } }, include: { author: true } });

    // Step 3: put them back in score order
    const byId = new Map(posts.map((p) => [p.id, p])); // like dict((p.id, p) for p in posts)
    return ids.map((id) => byId.get(id)!); // ! = "trust me, it's there" (we just loaded it)
  }
}