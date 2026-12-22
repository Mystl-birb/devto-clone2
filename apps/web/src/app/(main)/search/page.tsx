import type { Metadata } from 'next';
import Link from 'next/link';
import { SearchQuerySchema, type SearchSort } from '@devto/contract';
import { getMe } from '../../../lib/api';
import { SearchResults } from './SearchResults';

// dev.to's own values for ?filters=
const TABS = [
  { filter: 'class_name:Article', label: 'Posts' },
  { filter: 'class_name:User', label: 'People' },
  { filter: 'class_name:Organization', label: 'Organizations' },
  { filter: 'class_name:Tag', label: 'Tags' },
  { filter: 'class_name:Comment', label: 'Comments' },
  { filter: 'MY_POSTS', label: 'My posts only' }, // only when logged in
];

// dev.to's own sort params
const SORTS: { sort: SearchSort; label: string; params: string }[] = [
  { sort: 'relevance', label: 'Most Relevant', params: '' },
  { sort: 'newest', label: 'Newest', params: '&sort_by=published_at&sort_direction=desc' },
  { sort: 'oldest', label: 'Oldest', params: '&sort_by=published_at&sort_direction=asc' },
];

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q } = SearchQuerySchema.parse(await searchParams);
  return { title: q ? `Search Results for ${q} - DEV Community` : 'Search Results - DEV Community' };
}

export default async function SearchPage({ searchParams }: Props) {
  const [params, me] = await Promise.all([searchParams, getMe()]);
  const { q } = SearchQuerySchema.parse(params);
  const tab = TABS.find((t) => t.filter === params.filters) ?? TABS[0];
  const byDate = params.sort_by === 'published_at';
  const sort = !byDate ? SORTS[0] : params.sort_direction === 'asc' ? SORTS[2] : SORTS[1];

  const url = (filter: string, sortParams: string) => `/search?q=${encodeURIComponent(q)}&filters=${filter}${sortParams}`;

  return (
    <div className="search-page">
      <header className="search-head">
        <h1>{q ? `Search results for ${q}` : 'Search results'}</h1>
        <nav aria-label="Search result sort options">
          <ul className="search-sort">
            {SORTS.map((s) => (
              <li key={s.sort}>
                <Link href={url(tab.filter, s.params)} aria-current={s === sort ? 'page' : undefined}>
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <nav aria-label="Search result types">
        <ul className="search-types">
          {TABS.filter((t) => t.filter !== 'MY_POSTS' || me).map((t) => (
            <li key={t.filter}>
              <Link href={url(t.filter, sort.params)} aria-current={t === tab ? 'page' : undefined}>
                {t.label}
              </Link>
            </li>
          ))}
          <li className="search-powered-by">
            <a href="https://www.algolia.com/developers/" target="_blank" rel="noopener noreferrer">
              Powered by Algolia
            </a>
          </li>
        </ul>
      </nav>

      <div className="search-results">
        {/* "#react" -> "react" */}
        <SearchResults filter={tab.filter} q={q.replaceAll('#', ' ').trim()} sort={sort.sort} />
      </div>
    </div>
  );
}