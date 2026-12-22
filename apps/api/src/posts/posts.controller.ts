import { Controller, Req } from '@nestjs/common';
import { TsRestHandler, tsRestHandler } from '@ts-rest/nest';
import type { Request } from 'express';
import { contract, type FeedSort, type TopPeriod } from '@devto/contract';
import { CARD_SELECT, toCards } from './cards';
import { PrismaService } from '../prisma/prisma.service';
import { AUTH_COOKIE, AuthService } from '../auth/auth.service';
import { cleanHtml } from './clean-html';
import { readingTime, renderMarkdown } from './markdown';
import { Prisma } from '@prisma/client';

const PAGE_SIZE = 20;
const TOP_DAYS = 7; // the sidebar's trending posts come from the last 7 days
const TRENDING_COUNT = 20; // dev.to's sidebar shows 20 links
const DISCUSSIONS_COUNT = 8; // Forem SidebarsController: ACTIVE_DISCUSSION_LIMIT = 8
const MORE_FROM_COUNT = 2; // Forem Articles::GetUserStickies: limit(2)
const STICKY_TRENDING_COUNT = 3; // Forem Articles::SuggestStickies: sample_size 3
// Forem SuggestStickies::SUGGESTION_TAGS: always-useful tags for the Trending list
const SUGGESTION_TAGS = ['career', 'productivity', 'discuss', 'explainlikeimfive'];

// What one sidebar link needs
const STICKY_SELECT = {
  title: true,
  slug: true,
  tags: true,
  author: { select: { username: true, name: true, avatarUrl: true } },
} satisfies Prisma.PostSelect;

function toSidebarPost(p: Prisma.PostGetPayload<{ select: typeof STICKY_SELECT }>) {
  return { path: `/${p.author.username}/${p.slug}`, title: p.title, tags: p.tags, author: p.author };
}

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

// Which posts a feed page shows
type FeedFilter = {
  tag?: string; // only posts with this tag
  followedBy?: string; // a user id: only posts by people this user follows
  boostFor?: string; // a user id: posts matching their followed tags and people rank higher
};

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
          // only a post that was already published counts as "edited" (Forem Articles::Updater)
          ...(post.published ? { editedAt: new Date() } : {}),
        },
      });
      return { status: 200, body: { username: user.username, slug: post.slug } }; // the URL never changes
    });
  }

  // DELETE /api/posts/:id: the author deletes their post
  @TsRestHandler(contract.posts.remove)
  remove(@Req() req: Request) {
    return tsRestHandler(contract.posts.remove, async ({ params }) => {
      const user = await this.auth.userFromToken(req.cookies[AUTH_COOKIE]);
      if (!user) return { status: 401, body: { message: 'Log in to delete' } };

      const post = await this.prisma.post.findUnique({ where: { id: params.id }, select: { authorId: true } });
      if (!post) return { status: 404, body: { message: 'Post not found' } };
      if (post.authorId !== user.id) return { status: 403, body: { message: 'You can only delete your own posts' } };

      // its comments, reactions, saves and notifications go too: onDelete: Cascade in the schema
      await this.prisma.post.delete({ where: { id: params.id } });
      return { status: 200, body: { ok: true } };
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
  list(@Req() req: Request) {
    return tsRestHandler(contract.posts.list, async ({ query }) => {
      const skip = (query.page - 1) * PAGE_SIZE; // page 1 skips 0, page 2 skips 20...
      const take = PAGE_SIZE + 1; // ask for 1 extra: if it exists, there is a next page

      const user = await this.auth.userFromToken(req.cookies[AUTH_COOKIE]);
      const following = query.feed === 'following';
      const filter: FeedFilter = {
        tag: query.tag,
        // logged out: user is null, so both stay undefined and you get the normal feed (like dev.to)
        followedBy: following ? user?.id : undefined,
        boostFor: following || query.tag ? undefined : user?.id, // only Discover is boosted
      };

      const posts =
        query.sort === 'relevant'
          ? await this.relevantPage(filter, skip, take)
          : await this.simplePage(query.sort, query.period, filter, skip, take);

      return {
        status: 200,
        body: {
          hasMore: posts.length > PAGE_SIZE,
          posts: await toCards(this.prisma, posts.slice(0, PAGE_SIZE)),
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
                body: { ...(await toCards(this.prisma, [post]))[0], published: post.published, bodyHtml: cleanHtml(post.bodyHtml) },
      };
    });
  }

    // The post page's right sidebar (Forem articles/_sticky_nav): the author, then "More from" OR "Trending"
  @TsRestHandler(contract.posts.sidebar)
  sidebar() {
    return tsRestHandler(contract.posts.sidebar, async ({ params }) => {
      const post = await this.prisma.post.findFirst({
        where: { slug: params.slug, author: { username: params.username } },
        select: {
          id: true,
          tags: true,
          author: {
            select: { id: true, username: true, name: true, avatarUrl: true, bio: true, location: true, createdAt: true },
          },
        },
      });
      if (!post) return { status: 404, body: { message: 'Post not found' } };

      const { author } = post;
      const tags = post.tags.filter((t) => t !== 'discuss'); // Forem: #discuss is too common to mean "related"

      // Forem GetUserStickies: the author's newest other posts that share at least one tag
      const moreFrom =
        tags.length === 0
          ? []
          : await this.prisma.post.findMany({
              where: { authorId: author.id, published: true, id: { not: post.id }, tags: { hasSome: tags } },
              orderBy: { createdAt: 'desc' },
              take: MORE_FROM_COUNT,
              select: STICKY_SELECT,
            });
      // only when there is no "More from"
      const trending = moreFrom.length > 0 ? [] : await this.suggestStickies(post.id, author.id, tags);

      return {
        status: 200,
        body: {
          author: {
            username: author.username,
            name: author.name,
            avatarUrl: author.avatarUrl,
            bio: author.bio,
            location: author.location,
            joinedAt: author.createdAt.toISOString(),
          },
          moreFrom: moreFrom.map(toSidebarPost),
          trending: trending.map(toSidebarPost),
        },
      };
    });
  }

  // Forem SuggestStickies: other people's posts from the last 5 days, picked at random.
  // Up to 3 that share a tag + up to 7 with a SUGGESTION_TAG, then 3 of those.
  // && = "the two lists have a tag in common". UNION drops a post that is in both.
  private async suggestStickies(postId: string, authorId: string, tags: string[]) {
    const picks = await this.prisma.$queryRaw<{ id: string }[]>`
      SELECT "id" FROM (
        (SELECT "id" FROM "Post"
         WHERE "published" = true AND "id" <> ${postId} AND "authorId" <> ${authorId}
           AND "createdAt" > NOW() - INTERVAL '5 days' AND "tags" && ${tags}::text[]
         ORDER BY random() LIMIT 3)
        UNION
        (SELECT "id" FROM "Post"
         WHERE "published" = true AND "id" <> ${postId} AND "authorId" <> ${authorId}
           AND "createdAt" > NOW() - INTERVAL '5 days' AND "tags" && ${SUGGESTION_TAGS}::text[]
         ORDER BY random() LIMIT 7)
      ) AS "picks"
      ORDER BY random()
      LIMIT ${STICKY_TRENDING_COUNT}`;
    return this.prisma.post.findMany({ where: { id: { in: picks.map((r) => r.id) } }, select: STICKY_SELECT });
  }

    // Sidebar: the most-reacted posts of the last 7 days, as plain links
  @TsRestHandler(contract.posts.trending)
  trending() {
    return tsRestHandler(contract.posts.trending, async ({ query }) => {
      const posts = await this.prisma.post.findMany({
        where: {
          published: true,
          createdAt: { gte: daysAgo(TOP_DAYS) },
          tags: query.tag ? { has: query.tag } : undefined, // undefined = don't filter
        },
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
    return tsRestHandler(contract.posts.discussions, async ({ query }) => {
      const posts = await this.prisma.post.findMany({
        where: {
          published: true,
          commentsCount: { gt: 0 },
          createdAt: { gte: daysAgo(7) },
          // on a tag page dev.to lists posts that have BOTH this tag and #discuss
          tags: query.tag ? { hasEvery: [query.tag, 'discuss'] } : undefined,
        },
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
    private simplePage(sort: Exclude<FeedSort, 'relevant'>, period: TopPeriod, filter: FeedFilter, skip: number, take: number) {
    const start = sort === 'top' ? periodStart(period) : null; // null = no date limit
    return this.prisma.post.findMany({
      // drafts never appear in feeds; gte = "greater than or equal" (>=)
      where: {
        published: true,
        createdAt: start ? { gte: start } : undefined,
        tags: filter.tag ? { has: filter.tag } : undefined,
        // "the author has at least one follower row where the follower is me"
        author: filter.followedBy ? { followers: { some: { followerId: filter.followedBy } } } : undefined,
      },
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
   private async relevantPage({ tag, followedBy, boostFor }: FeedFilter, skip: number, take: number) {
    // Prisma.empty = adds nothing to the query
    const withTag = tag ? Prisma.sql`AND ${tag} = ANY("tags")` : Prisma.empty;
    const onlyFollowed = followedBy
      ? Prisma.sql`AND "authorId" IN (SELECT "followedId" FROM "Follow" WHERE "followerId" = ${followedBy})`
      : Prisma.empty;
    // score x (1 + how many of its tags I follow + 1 if I follow the author)
    const boost = boostFor
      ? Prisma.sql`* (1
          + (SELECT COUNT(*) FROM "TagFollow" WHERE "userId" = ${boostFor} AND "tagName" = ANY("Post"."tags"))
          + (SELECT COUNT(*) FROM "Follow" WHERE "followerId" = ${boostFor} AND "followedId" = "Post"."authorId"))`
      : Prisma.empty;

    // Step 1: let Postgres compute the score and give us just the ids, in order
    const rows = await this.prisma.$queryRaw<{ id: string }[]>`
      SELECT "id" FROM "Post"
      WHERE "published" = true ${withTag} ${onlyFollowed}
      ORDER BY
        ("reactionsCount" + 2 * "commentsCount")
          / POWER(EXTRACT(EPOCH FROM (NOW() - "createdAt")) / 3600 + 2, 1.8) ${boost} DESC,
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