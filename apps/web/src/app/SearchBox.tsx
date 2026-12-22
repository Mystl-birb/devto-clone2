'use client';

import Form from 'next/form';
import { usePathname, useSearchParams } from 'next/navigation';
import { AlgoliaIcon, SearchIcon } from './headerIcons';

// Like dev.to: a new search on the search page keeps your tab and sort order
const KEEP = ['filters', 'sort_by', 'sort_direction'];

export function SearchBox() {
  const params = useSearchParams();
  const onSearchPage = usePathname() === '/search'; // "/tags" has a ?q= too, and that one isn't ours
  const get = (name: string) => (onSearchPage ? (params.get(name) ?? '') : '');
  const q = get('q');

  return (
    // the wrapper is the positioning box for the icon and the Algolia text
    <Form action="/search" className="search-wrap" role="search">
      {KEEP.map((name) => get(name) && <input key={name} type="hidden" name={name} value={get(name)} />)}
      <SearchIcon className="search-icon" />
      {/* key: a different search gives a fresh input, so leaving the search page empties it */}
      <input key={q} className="search" name="q" defaultValue={q} placeholder="Search..." aria-label="Search term" autoComplete="off" />
      <span className="search-powered">
        {/* {' '} = the space dev.to has between the text and the logo (JSX drops line-break spaces) */}
        Powered by Algolia{' '}
        <AlgoliaIcon className="search-powered-icon" />
      </span>
    </Form>
  );
}