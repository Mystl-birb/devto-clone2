import type { Tag } from '@devto/contract';
import type { PrismaService } from '../prisma/prisma.service';

export type CountedTag = { name: string; postsCount: number };

// How many published posts each of these tags has. Keeps the order; a tag with no posts gets 0.
export async function countTags(prisma: PrismaService, names: string[]): Promise<CountedTag[]> {
  const rows = await prisma.$queryRaw<CountedTag[]>`
    SELECT t AS "name", COUNT(*)::int AS "postsCount"
    FROM "Post", unnest("tags") AS t
    WHERE "published" = true AND t = ANY(${names}::text[])
    GROUP BY t`;
  const counts = new Map(rows.map((r) => [r.name, r.postsCount]));
  return names.map((name) => ({ name, postsCount: counts.get(name) ?? 0 }));
}

// Names + counts -> what the website shows: adds the Tag table's details and "do I follow it?"
export async function toTags(prisma: PrismaService, rows: CountedTag[], userId?: string): Promise<Tag[]> {
  const names = rows.map((r) => r.name);
  const [details, follows] = await Promise.all([
    prisma.tag.findMany({ where: { name: { in: names } } }),
    userId ? prisma.tagFollow.findMany({ where: { userId, tagName: { in: names } } }) : [],
  ]);
  const byName = new Map(details.map((d) => [d.name, d]));
  const followed = new Set(follows.map((f) => f.tagName));

  return rows.map(({ name, postsCount }) => {
    const d = byName.get(name); // undefined = no row in the Tag table
    return {
      name,
      postsCount,
      prettyName: d?.prettyName ?? null,
      summary: d?.summary ?? null,
      color: d?.color ?? null,
      badgeUrl: d?.badgeUrl ?? null,
      following: followed.has(name),
    };
  });
}