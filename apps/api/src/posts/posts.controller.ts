import { Controller, Req } from '@nestjs/common';
import { TsRestHandler, tsRestHandler } from '@ts-rest/nest';
import type { Request } from 'express';
import { contract, REACTION_CATEGORIES, type FeedSort, type ReactionCategory, type TopPeriod } from '@devto/contract';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AUTH_COOKIE, AuthService } from '../auth/auth.service';
import { cleanHtml } from './clean-html';
import { readingTime, renderMarkdown } from './markdown';

const PAGE_SIZE = 20;
const TOP_DAYS = 7; // the sidebar's trending posts come from the last 7 days
const TRENDING_COUNT = 20; // dev.to's sidebar shows 20 links
const DISCUSSIONS_COUNT = 8; // Forem SidebarsController: ACTIVE_DISCUSSION_LIMIT = 8

// The date `days` days ago, e.g. daysAgo(7) = one week ago
function daysAgo(days: number) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

// Where a Top period starts (Forem's Timeframe: 1.week.ago, 1.month.ago, 1.year.ago). infinity = no limit.
function periodStart(period: TopPeriod) {
  const d = new Date();
  if (period === 'week') d.setDate(d.getDate() - 7);
  else if (period === 'month') d.setMonth(d.getMonth() - 1);
  else if (period === 'year') d.setFullYear(d.getFullYear() - 1);
  else return null;
  return d;
}

// "My First Post!" -> "my-first-post"
function slugify(title: string) {
  const slug = title
    .toLowerCase()
    .normalize('NFKD') // "é" -> "e" + an accent mark...
    .replace(/[\u0300-\u036f]/g, '') // ...and then drop the accent mark
    .replace(/[^a-z0-9]+/g, '-') // anything else becomes "-"
    .replace(/^-+|-+$/g, '') // no "-" at the start or end
    .slice(0, 80);
  return slug || 'post';
}

// The columns a card needs. NOT bodyHtml (~26 KB each) and never the author's email.
const CARD_SELECT = {
  id: true,
  slug: true,
  title: true,
  tags: true,
  coverImageUrl: true,
  readingTime: true,
  typeOf: true,
  reactionsCount: true,
  commentsCount: true,
  devtoReactions: true,
  createdAt: true,
  author: { select: { username: true, name: true, avatarUrl: true } },
} satisfies Prisma.PostSelect;

// The TypeScript type of one row loaded with CARD_SELECT
type CardRow = Prisma.PostGetPayload<{ select: typeof CARD_SELECT }>;

// The 5 real reactions, in drawer order (saves are not reactions)
const PUBLIC_REACTIONS = REACTION_CATEGORIES.filter((c) => c !== 'readinglist');

// dev.to's card icons: kinds with at least 1, most used first, max 3.
// sort() keeps the original order for ties, so a tie goes to the one that comes first in the drawer.
function topReactions(counts: Record<string, number>) {
  return PUBLIC_REACTIONS.filter((c) => counts[c] > 0)
    .sort((a, b) => counts[b] - counts[a])
    .slice(0, 3);
}

// DB row -> what a card needs. Used by the feed AND the post page.
// ours = this post's reactions from OUR users, e.g. { like: 2 } (dev.to's numbers are in the row)
function toCard(p: CardRow, ours: Partial<Record<ReactionCategory, number>> = {}) {
  const devto = (p.devtoReactions ?? {}) as Partial<Record<ReactionCategory, number>>;
  const counts: Record<string, number> = {};
  for (const c of PUBLIC_REACTIONS) counts[c] = (devto[c] ?? 0) + (ours[c] ?? 0);
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    tags: p.tags,
    coverImageUrl: p.coverImageUrl,
    readingTime: p.readingTime,
    typeOf: p.typeOf,
    reactionsCount: p.reactionsCount,
    commentsCount: p.commentsCount,
    topReactions: topReactions(counts),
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
    constructor(
    private prisma: PrismaService,
    private auth: AuthService,
  ) {}

  // POST /api/posts/quickie: the home page's "What's on your mind?" box.
  // dev.to saves it as a published post with type_of "status": the text is the title, no body, no tags.
  @TsRestHandler(contract.posts.quickie)
  quickie(@Req() req: Request) {
    return tsRestHandler(contract.posts.quickie, async ({ body }) => {
      const user = await this.auth.userFromToken(req.cookies[AUTH_COOKIE]);
      if (!user) return { status: 401, body: { message: 'Log in to post' } };
      if (user.banned) return { status: 403, body: { message: 'Your account is banned' } };

      const post = await this.prisma.post.create({
        data: {
          slug: await this.uniqueSlug(body.title),
          title: body.title,
          bodyMarkdown: '',
          bodyHtml: '',
          tags: [],
          typeOf: 'status',
          authorId: user.id,
        },
      });
      return { status: 201, body: { username: user.username, slug: post.slug } };
    });
  }

  // POST /api/posts: the editor's Publish button
  @TsRestHandler(contract.posts.create)
  create(@Req() req: Request) {
    return tsRestHandler(contract.posts.create, async ({ body }) => {
      const user = await this.auth.userFromToken(req.cookies[AUTH_COOKIE]);
      if (!user) return { status: 401, body: { message: 'Log in to write a post' } };
      if (user.banned) return { status: 403, body: { message: 'Your account is banned' } };

      const post = await this.prisma.post.create({
        data: {
          slug: await this.uniqueSlug(body.title),
          title: body.title,
          bodyMarkdown: body.bodyMarkdown,
          bodyHtml: renderMarkdown(body.bodyMarkdown),
          tags: [...new Set(body.tags)], // Set drops repeats, like list(dict.fromkeys(tags))
          readingTime: readingTime(body.bodyMarkdown),
          authorId: user.id,
          published: body.published, // Save Draft sends false
          coverImageUrl: body.coverImageUrl,
        },
      });
      return { status: 201, body: { username: user.username, slug: post.slug } };
    });
  }

  // POST /api/posts/preview: the editor's Preview tab. Same renderer as Publish, so what you see is what you get.
  @TsRestHandler(contract.posts.preview)
  preview(@Req() req: Request) {
    return tsRestHandler(contract.posts.preview, async ({ body }) => {
      const user = await this.auth.userFromToken(req.cookies[AUTH_COOKIE]);
      if (!user) return { status: 401, body: { message: 'Log in to preview' } };
      return { status: 200, body: { bodyHtml: renderMarkdown(body.bodyMarkdown) } };
    });
  }

  // GET /api/posts/:username/:slug/source: the editor opens your own post (its Markdown, not the HTML)
  @TsRestHandler(contract.posts.source)
  source(@Req() req: Request) {
    return tsRestHandler(contract.posts.source, async ({ params }) => {
      const user = await this.auth.userFromToken(req.cookies[AUTH_COOKIE]);
      if (!user) return { status: 401, body: { message: 'Log in to edit' } };

      const post = await this.prisma.post.findFirst({
        where: { slug: params.slug, author: { username: params.username } },
      });
      if (!post) return { status: 404, body: { message: 'Post not found' } };
      if (post.authorId !== user.id) return { status: 403, body: { message: 'You can only edit your own posts' } };

      return {
        status: 200,
        body: {
          id: post.id,
          title: post.title,
          bodyMarkdown: post.bodyMarkdown ?? '', // ?? = "if null, use this" (imported posts have no Markdown)
          tags: post.tags,
          published: post.published,
          coverImageUrl: post.coverImageUrl,
        },
      };
    });
  }

  // PUT /api/posts/:id: Publish / Save Draft / Save changes on a post that already exists
  @TsRestHandler(contract.posts.update)
  update(@Req() req: Request) {
    return tsRestHandler(contract.posts.update, async ({ params, body }) => {
      const user = await this.auth.userFromToken(req.cookies[AUTH_COOKIE]);
      if (!user) return { status: 401, body: { message: 'Log in to edit' } };
      if (user.banned) return { status: 403, body: { message: 'Your account is banned' } };

      const post = await this.prisma.post.findUnique({ where: { id: params.id } });
      if (!post) return { status: 404, body: { message: 'Post not found' } };
      if (post.authorId !== user.id) return { status: 403, body: { message: 'You can only edit your own posts' } };

      await this.prisma.post.update({
        where: { id: post.id },
        data: {
          title: body.title,
          bodyMarkdown: body.bodyMarkdown,
          bodyHtml: renderMarkdown(body.bodyMarkdown),
          tags: [...new Set(body.tags)],
          readingTime: readingTime(body.bodyMarkdown),
          published: body.published,
          coverImageUrl: body.coverImageUrl, // null = the author removed it
          // a draft going live counts as posted *now* (dev.to sets its published date at that moment)
          ...(body.published && !post.published ? { createdAt: new Date() } : {}),
        },
      });
      return { status: 200, body: { username: user.username, slug: post.slug } }; // the URL never changes
    });
  }

  // Many rows -> cards. ONE query counts our users' reactions for all of them (not one query per post)
  private async toCards(rows: CardRow[]) {
    const groups = await this.prisma.reaction.groupBy({
      by: ['postId', 'category'], // one row per (post, kind), e.g. { postId: 'p1', category: 'like', _count: { _all: 2 } }
      where: { postId: { in: rows.map((r) => r.id) } },
      _count: { _all: true },
    });
    return rows.map((row) => {
      const ours: Partial<Record<ReactionCategory, number>> = {};
      for (const g of groups) if (g.postId === row.id) ours[g.category] = g._count._all;
      return toCard(row, ours);
    });
  }

  // dev.to style: "my-first-post-3k9a". Slugs are unique, so retry on the (rare) collision.
  private async uniqueSlug(title: string) {
    for (;;) {
      const slug = `${slugify(title)}-${Math.random().toString(36).slice(2, 6)}`;
      if (!(await this.prisma.post.findUnique({ where: { slug } }))) return slug;
    }
  }

  @TsRestHandler(contract.posts.list)
  list() {
    return tsRestHandler(contract.posts.list, async ({ query }) => {
      const skip = (query.page - 1) * PAGE_SIZE; // page 1 skips 0, page 2 skips 20...
      const take = PAGE_SIZE + 1; // ask for 1 extra: if it exists, there is a next page

            const posts =
        query.sort === 'relevant'
          ? await this.relevantPage(skip, take)
          : await this.simplePage(query.sort, query.period, skip, take);

      return {
        status: 200,
        body: {
          hasMore: posts.length > PAGE_SIZE,
          posts: await this.toCards(posts.slice(0, PAGE_SIZE)),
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
                body: { ...(await this.toCards([post]))[0], published: post.published, bodyHtml: cleanHtml(post.bodyHtml) },
      };
    });
  }

    // Sidebar: the most-reacted posts of the last 7 days, as plain links
  @TsRestHandler(contract.posts.trending)
  trending() {
    return tsRestHandler(contract.posts.trending, async () => {
      const posts = await this.prisma.post.findMany({
        where: { published: true, createdAt: { gte: daysAgo(TOP_DAYS) } },
        orderBy: [{ reactionsCount: 'desc' }, { createdAt: 'desc' }],
        take: TRENDING_COUNT,
        // select = load ONLY these columns (not the big bodyHtml)
        select: { id: true, title: true, slug: true, author: { select: { username: true } } },
      });

      return {
        status: 200,
        body: {
          posts: posts.map((p) => ({ id: p.id, title: p.title, slug: p.slug, username: p.author.username })),
        },
      };
    });
  }

  // Logged-in sidebar: "Active discussions". Forem: published in the last week, at least 1 comment, max 8,
  // newest comment first. We don't store when the last comment came, so: most comments first, then newest post.
  @TsRestHandler(contract.posts.discussions)
  discussions() {
    return tsRestHandler(contract.posts.discussions, async () => {
      const posts = await this.prisma.post.findMany({
        where: { published: true, commentsCount: { gt: 0 }, createdAt: { gte: daysAgo(7) } },
        orderBy: [{ commentsCount: 'desc' }, { createdAt: 'desc' }],
        take: DISCUSSIONS_COUNT,
        select: { id: true, title: true, slug: true, commentsCount: true, author: { select: { username: true } } },
      });
      return {
        status: 200,
        body: {
          posts: posts.map((p) => ({
            id: p.id,
            title: p.title,
            slug: p.slug,
            username: p.author.username,
            commentsCount: p.commentsCount,
          })),
        },
      };
    });
  }

  // "latest" and "top" are plain sorts, so Prisma can do them directly
  private simplePage(sort: Exclude<FeedSort, 'relevant'>, period: TopPeriod, skip: number, take: number) {
    const start = sort === 'top' ? periodStart(period) : null; // null = no date limit
    return this.prisma.post.findMany({
      // drafts never appear in feeds; gte = "greater than or equal" (>=)
      where: start ? { published: true, createdAt: { gte: start } } : { published: true },
      orderBy:
        sort === 'top'
          ? [{ reactionsCount: 'desc' }, { createdAt: 'desc' }] // most reactions; ties -> newer first
          : [{ createdAt: 'desc' }, { id: 'desc' }], // newest first; id breaks exact-time ties
      skip,
      take,
            select: CARD_SELECT, // only the card's columns (+ the author's 3 fields, via a JOIN)
    });
  }

  // "relevant" = a "hot" score: engagement pushes a post up, age pulls it down.
  //   score = (reactions + 2 * comments) / (hoursOld + 2) ^ 1.8
  // Same idea as Hacker News. Prisma can't sort by a formula, so step 1 is raw SQL.
  private async relevantPage(skip: number, take: number) {
    // Step 1: let Postgres compute the score and give us just the ids, in order
    const rows = await this.prisma.$queryRaw<{ id: string }[]>`
      SELECT "id" FROM "Post"
      WHERE "published" = true
      ORDER BY
        ("reactionsCount" + 2 * "commentsCount")
          / POWER(EXTRACT(EPOCH FROM (NOW() - "createdAt")) / 3600 + 2, 1.8) DESC,
        "createdAt" DESC
      LIMIT ${take} OFFSET ${skip}`;
    const ids = rows.map((r) => r.id);

    // Step 2: load those posts with their authors (Prisma returns them in random order)
       const posts = await this.prisma.post.findMany({ where: { id: { in: ids } }, select: CARD_SELECT });

    // Step 3: put them back in score order
    const byId = new Map(posts.map((p) => [p.id, p])); // like dict((p.id, p) for p in posts)
    return ids.map((id) => byId.get(id)!); // ! = "trust me, it's there" (we just loaded it)
  }
}