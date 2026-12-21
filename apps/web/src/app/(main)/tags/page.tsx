import type { Metadata } from 'next';
import Form from 'next/form';
import Link from 'next/link';
import { TagsQuerySchema, type TagsQuery } from '@devto/contract';
import { getMe, serverApi } from '../../../lib/api';
import { SearchIcon } from '../settings/icons';
import { TagButtons } from '../TagButtons';
import { TagLink } from '../TagLink';

export const metadata: Metadata = { title: 'Tags - DEV Community' };

const SORTS: { sort: TagsQuery['sort']; label: string }[] = [
  { sort: 'trending', label: 'Trending' },
  { sort: 'popular', label: 'Most posts' },
  { sort: 'alphabetical', label: 'A–Z' },
];

// Leaves out what is default: /tags, not /tags?q=&sort=trending
function tagsUrl(q: string, sort: TagsQuery['sort']) {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (sort !== 'trending') params.set('sort', sort);
  return params.size > 0 ? `/tags?${params}` : '/tags';
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function TagsPage({ searchParams }: Props) {
  const { q, sort } = TagsQuerySchema.parse(await searchParams);
  const api = await serverApi();
  const [res, me] = await Promise.all([api.tags.list({ query: { q, sort } }), getMe()]);
  if (res.status !== 200) throw new Error('Could not load tags');
  const { tags, hasMore } = res.body;

  return (
    <div className="tags-page">
      <header className="tags-header">
        <h1 className="crayons-title">{q ? `Search results for ${q}` : 'Tags'}</h1>
        <div className="tags-actions">
          <div>
            <Link href="/dashboard/following_tags" className="crayons-btn crayons-btn--ghost">
              Following tags
            </Link>{' '}
            {/* only for show */}
            <button type="button" className="crayons-btn crayons-btn--ghost">
              Hidden tags
            </button>
          </div>
          <Form action="/tags" className="tags-search" role="search">
            {sort !== 'trending' && <input type="hidden" name="sort" value={sort} />}
            {/* key: a new search gives a fresh input, so "Clear search" empties it */}
            <input key={q} name="q" defaultValue={q} placeholder="Search for tag" aria-label="Tag search term" autoComplete="off" />
            <button type="submit" aria-label="Search tags">
              <SearchIcon size={24} />
            </button>
          </Form>
        </div>
      </header>

      {tags.length === 0 ? (
        <div className="crayons-card tags-empty">
          <p>{q ? `No tags match "${q}".` : 'No tags are available yet.'}</p>
          {q && (
            <Link href={tagsUrl('', sort)} className="crayons-btn crayons-btn--outlined crayons-btn--s">
              Clear search
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="tags-controls">
            <nav aria-label="Sort tags">
              <ul className="tags-tabs">
                {SORTS.map((s) => (
                  <li key={s.sort}>
                    <Link href={tagsUrl(q, s.sort)} data-text={s.label} aria-current={s.sort === sort ? 'page' : undefined}>
                      {s.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            {q && (
              <div className="tags-found">
                <span>{!hasMore && tags.length === 1 ? '1 matching tag' : `${tags.length}${hasMore ? '+' : ''} matching tags`}</span>
                <Link href={tagsUrl('', sort)} className="crayons-btn crayons-btn--ghost crayons-btn--s">
                  Clear search
                </Link>
              </div>
            )}
          </div>

          <div className="tags-list">
            {tags.map((tag) => (
              <div key={tag.name} className="crayons-card tag-card">
                <div className="tag-card__head">
                  <h2>
                    <TagLink name={tag.name} color={tag.color} />
                  </h2>
                  <span>{tag.postsCount === 1 ? '1 post' : `${tag.postsCount.toLocaleString('en-US')} posts`}</span>
                </div>
                {tag.summary && <p>{tag.summary}</p>}
                <div className="tag-card__foot">
                  <TagButtons name={tag.name} initialFollowing={tag.following} loggedIn={me !== null} />
                  {tag.badgeUrl && <img src={tag.badgeUrl} alt="" loading="lazy" />}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}