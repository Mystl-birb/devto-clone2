// Imports real articles from dev.to's public API into OUR database.
// Authors become rows in User, articles become rows in Post.
//
// Run from apps/api:
//   pnpm import:devto          -> up to 60 popular + 60 latest articles
//   pnpm import:devto 200      -> up to 200 of each
//
// Safe to run again: it UPDATES articles it already imported instead of duplicating them.
// (.mts = "this file is an ES module", so Node doesn't have to guess and warn)

import { PrismaClient } from '@prisma/client';

const API = 'https://dev.to/api';
const PER_PAGE = 30; // how many articles we ask dev.to for per list request
const DELAY_MS = 350; // pause between requests, so we never flood dev.to's free API

// NEW: dev.to has two lists we need. Popular ones feed our "Relevant" and "Top" tabs,
// the latest ones feed "Latest" (brand-new posts never appear in the popular list).
const LISTS = ['/articles', '/articles/latest'];

const prisma = new PrismaClient();
const wanted = Number(process.argv[2] ?? 60); // per list. process.argv = Python's sys.argv

// ---- The shape of dev.to's JSON (only the fields we use) -------------------
// A TypeScript `type` is like a Python TypedDict: it describes data, it doesn't create anything.
type DevtoUser = {
  user_id: number;
  username: string;
  name: string;
  profile_image_90: string; // 90x90 avatar: plenty for our 32px circle
};

type DevtoArticle = {
  id: number;
  slug: string;
  title: string;
  body_html: string; // only in the SINGLE-article endpoint, not in the list
  cover_image: string | null; // `| null` = "or None"
  tags: string[]; // careful: an ARRAY here, but a "a, b" STRING in the list endpoint
  reading_time_minutes: number;
  published_at: string; // ISO date text, e.g. "2026-12-15T13:00:00Z"
  public_reactions_count: number; // NEW
  comments_count: number; // NEW
  user: DevtoUser;
};

// ---- Helpers ---------------------------------------------------------------
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Download a URL and parse its JSON. <T> = "the caller tells me what type comes back".
async function getJson<T>(url: string): Promise<T> {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'devto-clone-import-script', Accept: 'application/json' },
    });
    if (res.ok) return (await res.json()) as T;
    if (res.status === 429) {
      // 429 = "Too Many Requests": dev.to asks us to slow down, so wait longer and retry
      await sleep(5000 * attempt);
      continue;
    }
    throw new Error(`${res.status} ${res.statusText} for ${url}`);
  }
  throw new Error(`still rate-limited after 3 tries: ${url}`);
}

// NEW: collect up to `wanted` article ids from ONE dev.to list (pages of 30)
async function collectIds(listPath: string): Promise<number[]> {
  const ids: number[] = [];
  for (let page = 1; ids.length < wanted; page++) {
    const list = await getJson<{ id: number }[]>(`${API}${listPath}?per_page=${PER_PAGE}&page=${page}`);
    if (list.length === 0) break; // dev.to ran out of articles
    ids.push(...list.map((a) => a.id)); // like ids.extend(a["id"] for a in list)
    await sleep(DELAY_MS);
  }
  return ids.slice(0, wanted);
}

// ---- Save ONE article (and its author) -------------------------------------
async function saveArticle(a: DevtoArticle) {
  // upsert = "update it if it exists, otherwise insert it". We match on dev.to's own id.
  const author = await prisma.user.upsert({
    where: { devtoUserId: a.user.user_id },
    update: { name: a.user.name || a.user.username, avatarUrl: a.user.profile_image_90 },
    create: {
      devtoUserId: a.user.user_id,
      username: a.user.username,
      name: a.user.name || a.user.username, // some people leave their name empty
      avatarUrl: a.user.profile_image_90,
    },
  });

  const fields = {
    title: a.title,
    bodyHtml: a.body_html,
    coverImageUrl: a.cover_image,
    tags: a.tags,
    readingTime: a.reading_time_minutes,
    reactionsCount: a.public_reactions_count, // NEW: re-imports refresh the counts too
    commentsCount: a.comments_count, // NEW
  };
  await prisma.post.upsert({
    where: { devtoId: a.id },
    update: fields, // re-import: refresh the text in case the author edited it
    create: {
      ...fields, // "..." copies every key of `fields` in here (like Python's **fields)
      devtoId: a.id,
      slug: a.slug,
      createdAt: new Date(a.published_at), // keep dev.to's date so "newest first" matches dev.to
      authorId: author.id,
    },
  });
}

// ---- Main ------------------------------------------------------------------
async function main() {
  // Step 1: collect ids from every list (the lists have no body_html)
  const ids: number[] = [];
  for (const listPath of LISTS) {
    const listIds = await collectIds(listPath);
    console.log(`${listPath}: ${listIds.length} articles`);
    ids.push(...listIds);
  }
  // a post can be popular AND recent, so it may be in both lists: keep each id once
  const uniqueIds = [...new Set(ids)];

  // Step 2: fetch each FULL article (with body_html) and save it
  let saved = 0;
  let failed = 0;
  for (const id of uniqueIds) {
    try {
      const article = await getJson<DevtoArticle>(`${API}/articles/${id}`);
      await saveArticle(article);
      saved++;
      console.log(`[${saved}/${uniqueIds.length}] ${article.title}`);
    } catch (err) {
      // one bad article (deleted, name clash, ...) shouldn't stop the whole import
      failed++;
      console.warn(`skipped article ${id}: ${(err as Error).message.split('\n').pop()}`);
    }
    await sleep(DELAY_MS);
  }
  console.log(`\nDone: ${saved} saved, ${failed} skipped.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1; // tell the terminal the script failed
  })
  .finally(() => prisma.$disconnect()); // always close the database connection