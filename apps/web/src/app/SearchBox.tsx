'use client';

import Form from 'next/form';
import { useParams, usePathname, useSearchParams } from 'next/navigation';
import { AlgoliaIcon, SearchIcon } from './headerIcons';

// Like dev.to: a new search on the search page keeps your tab and sort order
const KEEP = ['filters', 'sort_by', 'sort_direction'];

export function SearchBox() {
  const params = useSearchParams();
  const pathname = usePathname();
  const onSearchPage = pathname === '/search'; // "/tags" has a ?q= too, and that one isn't ours
  // A post page = /username/slug. Only routes under [username]/[slug] have a "slug" param,
  // and the 2-part check leaves out /manage and /delete_confirm (Forem: only the post page has data-article-id)
  const { slug } = useParams<{ slug?: string }>();
  const onPostPage = !!slug && pathname.split('/').length === 3; // "/ben/my-post" -> ['', 'ben', 'my-post']
  const get = (name: string) => (onSearchPage ? (params.get(name) ?? '') : '');
  const q = get('q');

  return (
    // the wrapper is the positioning box for the icon and the Algolia text
    <Form action="/search" className="search-wrap" role="search">
      {KEEP.map((name) => get(name) && <input key={name} type="hidden" name={name} value={get(name)} />)}
      {/* dev.to: the magnifier is a real submit button (c-btn c-btn--icon-alone), tinted on hover */}
      <button type="submit" aria-label="Search" className="search-btn">
        <SearchIcon className="search-icon" />
      </button>
      {/* key: a different search gives a fresh input, so leaving the search page empties it */}
      <input key={q} className="search" name="q" defaultValue={q} placeholder={onPostPage ? 'Find related posts...' : 'Search...'} aria-label="Search term" autoComplete="off" />
      <span className="search-powered">
        {/* {' '} = the space dev.to has between the text and the logo (JSX drops line-break spaces) */}
        Powered by Algolia{' '}
        <AlgoliaIcon className="search-powered-icon" />
      </span>
    </Form>
  );
}