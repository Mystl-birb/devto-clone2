import Link from 'next/link';
import type { FeedSort } from '@devto/contract';
import { getMe, serverApi } from '../../lib/api';
import { LeftSidebar } from './LeftSidebar';
import { InfiniteFeed } from './InfiniteFeed';
import { RightSidebar } from './RightSidebar';

// The 3 tabs, with the same URLs as dev.to
const TABS: { sort: FeedSort; label: string; href: string }[] = [
  { sort: 'relevant', label: 'Relevant', href: '/' },
  { sort: 'latest', label: 'Latest', href: '/latest' },
  { sort: 'top', label: 'Top', href: '/top/week' },
];

// The whole home page layout. Each tab's page.tsx renders this with its own `sort`.
export async function HomeFeed({ sort }: { sort: FeedSort }) {
    const api = await serverApi();
  // ask for the feed AND the sidebar at the same time, then wait for both
    const [res, trendingRes, me, countRes] = await Promise.all([
    api.posts.list({ query: { page: 1, sort } }),
    api.posts.trending(),
    getMe(), // null = not logged in -> show the welcome card
    api.users.count(), // "a community of N amazing developers"
  ]);
  const memberCount = countRes.status === 200 ? countRes.body.count : 0;
  const posts = res.status === 200 ? res.body.posts : [];
  const hasMore = res.status === 200 ? res.body.hasMore : false;
  const trending = trendingRes.status === 200 ? trendingRes.body.posts : [];

  return (
    <div className="home">
      <LeftSidebar loggedIn={me !== null} memberCount={memberCount} />

      <div className="feed">
        <nav className="feed-tabs">
          {TABS.map((tab) => (
            <Link
              key={tab.sort}
              href={tab.href}
              className={tab.sort === sort ? 'feed-tab feed-tab-active' : 'feed-tab'}
              aria-current={tab.sort === sort ? 'page' : undefined} // tells screen readers "you are here"
            >
              {tab.label}
            </Link>
          ))}
        </nav>

        {posts.length === 0 && <p className="feed-empty">No posts yet.</p>}
        {/* key={sort}: switching tabs gives a FRESH InfiniteFeed (page 1, empty state) */}
        <InfiniteFeed key={sort} sort={sort} firstPage={posts} firstHasMore={hasMore} />
      </div>

      <RightSidebar trending={trending} />
    </div>
  );
}