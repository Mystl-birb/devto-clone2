import { REACTION_CATEGORIES, type ReactionCategory } from '@devto/contract';
import { Prisma } from '@prisma/client';
import type { PrismaService } from '../prisma/prisma.service';

// Building feed cards. Used by the feed, the post page and the profile page.

// The columns a card needs. NOT bodyHtml (~26 KB each) and never the author's email.
export const CARD_SELECT = {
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
export type CardRow = Prisma.PostGetPayload<{ select: typeof CARD_SELECT }>;

// The 5 real reactions, in drawer order (saves are not reactions)
const PUBLIC_REACTIONS = REACTION_CATEGORIES.filter((c) => c !== 'readinglist');

// dev.to's card icons: kinds with at least 1, most used first, max 3.
// sort() keeps the original order for ties, so a tie goes to the one that comes first in the drawer.
function topReactions(counts: Record<string, number>) {
  return PUBLIC_REACTIONS.filter((c) => counts[c] > 0)
    .sort((a, b) => counts[b] - counts[a])
    .slice(0, 3);
}

// DB row -> what a card needs.
// ours = this post's reactions from OUR users, e.g. { like: 2 } (dev.to's numbers are in the row)
// colors = every tag colour we loaded, e.g. Map { 'ai' => '#17fd1a' }
function toCard(p: CardRow, ours: Partial<Record<ReactionCategory, number>>, colors: Map<string, string>) {
  const devto = (p.devtoReactions ?? {}) as Partial<Record<ReactionCategory, number>>;
  const counts: Record<string, number> = {};
  for (const c of PUBLIC_REACTIONS) counts[c] = (devto[c] ?? 0) + (ours[c] ?? 0);
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    tags: p.tags,
    tagColors: Object.fromEntries(p.tags.filter((t) => colors.has(t)).map((t) => [t, colors.get(t)!])),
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

// Many rows -> cards. ONE query counts our users' reactions for all of them (not one query per post)
export async function toCards(prisma: PrismaService, rows: CardRow[]) {
  const groups = await prisma.reaction.groupBy({
    by: ['postId', 'category'], // one row per (post, kind), e.g. { postId: 'p1', category: 'like', _count: { _all: 2 } }
    where: { postId: { in: rows.map((r) => r.id) } },
    _count: { _all: true },
  });
   // ONE query for the colours of every tag on these cards
  const tagRows = await prisma.tag.findMany({
    where: { name: { in: [...new Set(rows.flatMap((r) => r.tags))] }, color: { not: null } },
    select: { name: true, color: true },
  });
  const colors = new Map(tagRows.map((t) => [t.name, t.color!])); // ! = never null, the query skipped those

  return rows.map((row) => {
    const ours: Partial<Record<ReactionCategory, number>> = {};
    for (const g of groups) if (g.postId === row.id) ours[g.category] = g._count._all;
    return toCard(row, ours, colors);
  });
}
