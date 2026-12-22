import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';

// Copies real articles from dev.to's public API into OUR database, every hour,
// and deletes imported posts older than KEEP_DAYS so the database stays small.

const API = 'https://dev.to/api';
const PER_PAGE = 30; // articles per list request
const PER_LIST = 60; // how many to take from each list per run
const DELAY_MS = 360; // pause between requests, so we never flood dev.to's free API
const KEEP_DAYS = 10; // imported posts older than this are deleted (and never imported)

// Popular ones feed "Relevant" and "Top"; latest ones feed "Latest"
const LISTS = ['/articles', '/articles/latest'];

// ---- The shape of dev.to's JSON (only the fields we use) -------------------
type DevtoListItem = {
  id: number;
  published_at: string; // ISO date text
};

type DevtoArticle = {
  id: number;
  slug: string;
  title: string;
  body_html: string; // only in the SINGLE-article endpoint, not in the list
  cover_image: string | null;
  tags: string[];
  reading_time_minutes: number;
  published_at: string;
  public_reactions_count: number;
  comments_count: number;
  user: {
    user_id: number;
    username: string;
    name: string;
    profile_image_90: string;
  };
};

// dev.to's /api/comments?a_id=... answer: a tree, each comment holds its replies in `children`
type DevtoComment = {
  id_code: string; // e.g. "3pl99", also used in dev.to's #comment-3pl99 links
  created_at: string;
  body_html: string;
  user: { user_id?: number; username?: string; name?: string; profile_image_90?: string }; // {} for a deleted comment
  children: DevtoComment[];
};

// dev.to's /reactions?article_id=... answer (the same one its own post page loads)
type DevtoReactionCounts = {
  article_reaction_counts: { category: string; count: number }[]; // [{ category: 'like', count: 46 }, ...]
};
// ---- Helpers ---------------------------------------------------------------
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Download a URL and parse its JSON, retrying politely if dev.to says "slow down"
async function getJson<T>(url: string): Promise<T> {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'devto-clone-import', Accept: 'application/json' },
    });
    if (res.ok) return (await res.json()) as T;
    if (res.status === 429) {
      // 429 = "Too Many Requests": wait longer each time, then retry
      await sleep(5000 * attempt);
      continue;
    }
    throw new Error(`${res.status} ${res.statusText} for ${url}`);
  }
  throw new Error(`still rate-limited after 3 tries: ${url}`);
}

@Injectable()
export class DevtoImportService {
  private readonly logger = new Logger(DevtoImportService.name); // prints "[DevtoImportService] ..."
  private running = false; // true while an import is in progress

  constructor(private prisma: PrismaService) {}

  // Every hour, at minute 0 (01:00, 02:00, ...)
  @Cron('0 * * * *')
  async scheduledImport() {
    await this.run();
  }

  // One full import + cleanup. Used by the hourly cron AND by "pnpm import:devto".
  async run() {
    if (this.running) {
      this.logger.warn('An import is already running, skipping this one');
      return;
    }
    this.running = true;
    try {
      const result = await this.importArticles();
      const deleted = await this.deleteOldPosts();
      this.logger.log(
        `Import done: ${result.saved} saved, ${result.failed} failed, ${deleted} old posts deleted`,
      );
    } catch (err) {
      // never let a failed import crash the API
      this.logger.error(`Import failed: ${(err as Error).message}`);
    } finally {
      this.running = false; // runs whether it worked or not
    }
  }

  // The date before which posts are "too old"
  private cutoff() {
    return new Date(Date.now() - KEEP_DAYS * 24 * 60 * 60 * 1000);
  }

  // Step 1: collect up to PER_LIST recent article ids from ONE list
  private async collectIds(listPath: string) {
    const cutoff = this.cutoff();
    const ids: number[] = [];
    for (let page = 1; ids.length < PER_LIST && page <= 10; page++) {
      const list = await getJson<DevtoListItem[]>(`${API}${listPath}?per_page=${PER_PAGE}&page=${page}`);
      if (list.length === 0) break; // dev.to ran out of articles
      // skip posts we'd delete anyway
      ids.push(...list.filter((a) => new Date(a.published_at) >= cutoff).map((a) => a.id));
      await sleep(DELAY_MS);
    }
    return ids.slice(0, PER_LIST);
  }

  // Step 2: download each full article and save it
  private async importArticles() {
    const ids: number[] = [];
    for (const listPath of LISTS) ids.push(...(await this.collectIds(listPath)));
    const uniqueIds = [...new Set(ids)]; // a post can be in both lists: keep each id once

    let saved = 0;
    let failed = 0;
    for (const id of uniqueIds) {
      try {
        const article = await getJson<DevtoArticle>(`${API}/articles/${id}`);
        await sleep(DELAY_MS);
        // not in the article JSON: the per-kind counts (46 likes, 10 unicorns...) come from a 2nd request
        const reactions = await getJson<DevtoReactionCounts>(`https://dev.to/reactions?article_id=${id}`);
        const post = await this.saveArticle(article, reactions);
        saved++;
        // the comments: one more request. Its own try, so a problem here doesn't count the saved article as failed
        if (article.comments_count > 0) {
          try {
            await sleep(DELAY_MS);
            const tree = await getJson<DevtoComment[]>(`${API}/comments?a_id=${id}`);
            await this.saveComments(post.id, tree, null); // null = top level
          } catch (err) {
            this.logger.warn(`comments of article ${id} not imported: ${(err as Error).message}`);
          }
        }
      } catch (err) {
        // one bad article (deleted, name clash, ...) shouldn't stop the whole import
        failed++;
        this.logger.warn(`skipped article ${id}: ${(err as Error).message.split('\n').pop()}`);
      }
      await sleep(DELAY_MS);
    }
    return { saved, failed };
  }

  // Save ONE article and its author. upsert = update if it exists, insert if not.
  private async saveArticle(a: DevtoArticle, r: DevtoReactionCounts) {
    const author = await this.prisma.user.upsert({
      where: { devtoUserId: a.user.user_id },
      update: { name: a.user.name || a.user.username, avatarUrl: a.user.profile_image_90 },
      create: {
        devtoUserId: a.user.user_id,
        username: a.user.username,
        name: a.user.name || a.user.username,
        avatarUrl: a.user.profile_image_90,
      },
    });

    // [{ category: 'like', count: 46 }, ...] -> { like: 46, ... }  (like {x['category']: x['count'] for x in ...})
    const devtoReactions = Object.fromEntries(r.article_reaction_counts.map((c) => [c.category, c.count]));

    // our own users' reactions on this post (saves don't count), kept on top of dev.to's number
    const ours = await this.prisma.reaction.count({
      where: { post: { devtoId: a.id }, category: { not: 'readinglist' } },
    });

    const fields = {
      title: a.title,
      bodyHtml: a.body_html,
      coverImageUrl: a.cover_image,
      tags: a.tags,
      readingTime: a.reading_time_minutes,
      reactionsCount: a.public_reactions_count + ours,
      devtoReactions,
      commentsCount: a.comments_count,
    };
    return this.prisma.post.upsert({
      where: { devtoId: a.id },
      update: fields, // already imported: refresh text and counts
      create: {
        ...fields,
        devtoId: a.id,
        slug: a.slug,
        createdAt: new Date(a.published_at), // keep dev.to's date so "newest first" matches dev.to
        authorId: author.id,
      },
    });
  }

    // Save a list of comments and (calling itself) all their replies. parentId = the comment they answer.
  private async saveComments(postId: string, list: DevtoComment[], parentId: string | null) {
    for (const c of list) {
      try {
        const { user_id, username = '', name, profile_image_90 } = c.user;
        // a deleted comment comes with an empty user {}: no author, but we keep it so its replies stay in place
        const author = user_id
          ? await this.prisma.user.upsert({
              where: { devtoUserId: user_id },
              update: { name: name || username, avatarUrl: profile_image_90 },
              create: { devtoUserId: user_id, username, name: name || username, avatarUrl: profile_image_90 },
            })
          : null;
        const fields = { bodyHtml: c.body_html, deleted: !author, authorId: author?.id ?? null };
        const saved = await this.prisma.comment.upsert({
          where: { devtoIdCode: c.id_code },
          // already imported: it may have been edited or deleted since. Never "un-delete": a comment our admin hid
          // ("Unpublish all posts") must stay hidden, and dev.to never brings a deleted comment back either.
          update: author ? { bodyHtml: c.body_html, authorId: author.id } : fields,
          create: { ...fields, devtoIdCode: c.id_code, createdAt: new Date(c.created_at), postId, parentId },
        });
        await this.saveComments(postId, c.children, saved.id); // the replies point at this comment
      } catch (err) {
        // e.g. the commenter's username is taken by one of OUR users: skip that comment (and its replies)
        this.logger.warn(`skipped comment ${c.id_code}: ${(err as Error).message.split('\n').pop()}`);
      }
    }
  }

  // Step 3: delete imported posts older than KEEP_DAYS, then imported authors with no posts left
  private async deleteOldPosts() {
    const { count } = await this.prisma.post.deleteMany({
      // devtoId not null = ONLY imported posts. Posts our own users write are never touched.
      where: { devtoId: { not: null }, createdAt: { lt: this.cutoff() } }, // lt = "less than" (older)
    });
    await this.prisma.user.deleteMany({
      where: { devtoUserId: { not: null }, posts: { none: {} }, comments: { none: {} } }, // imported AND has no posts
    });
    return count;
  }
}