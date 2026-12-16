import Link from 'next/link';
import type { FeedSort } from '@devto/contract';
import { serverApi } from '../../lib/api';
import { LeftSidebar } from './LeftSidebar';
import { InfiniteFeed } from './InfiniteFeed';

// The 3 tabs, with the same URLs as dev.to
const TABS: { sort: FeedSort; label: string; href: string }[] = [
  { sort: 'relevant', label: 'Relevant', href: '/' },
  { sort: 'latest', label: 'Latest', href: '/latest' },
  { sort: 'top', label: 'Top', href: '/top/week' },
];

// The whole home page layout. Each tab's page.tsx renders this with its own `sort`.
export async function HomeFeed({ sort }: { sort: FeedSort }) {
  const api = await serverApi();
  const res = await api.posts.list({ query: { page: 1, sort } });
  const posts = res.status === 200 ? res.body.posts : [];
  const hasMore = res.status === 200 ? res.body.hasMore : false;

  return (
    <div className="home">
      <LeftSidebar />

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

      <aside className="right-sidebar">{/* Lesson 10: "Active discussions" etc. */}</aside>
    </div>
  );
}