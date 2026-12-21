import Link from 'next/link';
import type { FeedSort, TopPeriod } from '@devto/contract';
import { getMe, serverApi } from '../../lib/api';
import { LeftSidebar } from './LeftSidebar';
import { InfiniteFeed } from './InfiniteFeed';
import { RightSidebar } from './RightSidebar';
import { QuickieForm } from './QuickieForm';
import { FeedMenu } from './FeedMenu';
import { FeedIcon, type FeedIconName } from './feedIcons';
import { NoResults } from './NoResults';

// What a home page URL shows. curated needs staff picks, which we don't have.
export type FeedView = FeedSort | 'following' | 'following-latest' | 'curated';
// Which list each view loads. null = nothing to load
function viewSort(view: FeedView): FeedSort | null {
  if (view === 'curated') return null;
  if (view === 'following') return 'relevant';
  if (view === 'following-latest') return 'latest';
  return view;
}

// Logged OUT: dev.to's 3 tabs
const TABS: { sort: FeedSort; label: string; href: string }[] = [
  { sort: 'relevant', label: 'Relevant', href: '/' },
  { sort: 'latest', label: 'Latest', href: '/latest' },
  { sort: 'top', label: 'Top', href: '/top/week' },
];
// ...and when Top is open, its time ranges (Forem: views.stories.sort.week/month/year/infinity)
const PERIODS: { period: TopPeriod; label: string }[] = [
  { period: 'week', label: 'Week' },
  { period: 'month', label: 'Month' },
  { period: 'year', label: 'Year' },
  { period: 'infinity', label: 'Infinity' },
];

// Logged IN: dev.to's 4 pill tabs (Forem: articles/_feed_nav.html.erb)
const PILLS: { id: 'discover' | 'following' | 'curated' | 'latest'; label: string; href: string; icon: FeedIconName }[] = [
  { id: 'discover', label: 'Discover', href: '/discover', icon: 'discover' },
  { id: 'following', label: 'Following', href: '/following', icon: 'people' },
  { id: 'curated', label: 'Curated', href: '/curated', icon: 'gem' },
  { id: 'latest', label: 'Latest', href: '/latest', icon: 'latest' },
];

// Which pill is lit: Top pages count as Discover on dev.to
function currentPill(view: FeedView) {
  if (view === 'following-latest') return 'following';
  if (view === 'following' || view === 'curated') return view;
  return 'discover';
}

// The whole home page layout. Each URL's page.tsx renders this with its own view.
// path = this page's URL, so the "..." menu can mark where you are.
export async function HomeFeed({ view, period = 'week', path }: { view: FeedView; period?: TopPeriod; path: string }) {
  const api = await serverApi();
    const sort = viewSort(view);
  const feed = view === 'following' || view === 'following-latest' ? 'following' : 'discover';
  // ask for everything at the same time, then wait for all of it
  const [res, me, countRes] = await Promise.all([
    sort ? api.posts.list({ query: { page: 1, feed, sort, period } }) : null,
    getMe(), // null = not logged in
    api.users.count(), // "a community of N amazing developers"
  ]);
  const loggedIn = me !== null;
  // logged in: "Active discussions"; logged out: trending links
  const sideRes = loggedIn ? await api.posts.discussions() : await api.posts.trending();

  const memberCount = countRes.status === 200 ? countRes.body.count : 0;
  const posts = res?.status === 200 ? res.body.posts : [];
  const hasMore = res?.status === 200 ? res.body.hasMore : false;
  const sidePosts = sideRes.status === 200 ? sideRes.body.posts : [];
  const pill = currentPill(view);

  return (
    <div className="home">
      <LeftSidebar loggedIn={loggedIn} memberCount={memberCount} />

      <div className="feed">
        {loggedIn ? (
          <>
            <QuickieForm />
            <nav className="feed-pills-row" aria-label="View posts by">
              <ul className="feed-pill-nav">
                {PILLS.map((p) => (
                  <li key={p.id}>
                    <Link
                      href={p.href}
                      className={p.id === pill ? 'pill-nav-item pill-nav-item-current' : 'pill-nav-item'}
                      aria-current={p.id === pill ? 'page' : undefined}
                    >
                      <FeedIcon name={p.icon} />
                      {/* dev.to's trick: an invisible bold copy keeps the width fixed when the label turns bold */}
                      <span className="pill-nav-label">
                        <span aria-hidden="true" className="pill-nav-label-bold">
                          {p.label}
                        </span>
                        <span className="pill-nav-label-text">{p.label}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <FeedMenu current={path} />
            </nav>
          </>
        ) : (
          <nav className="feed-tabs-row" aria-label="View posts by">
            <div className="feed-tabs">
              {TABS.map((tab) => (
                <Link
                  key={tab.sort}
                  href={tab.href}
                  className={tab.sort === view ? 'feed-tab feed-tab-active' : 'feed-tab'}
                  aria-current={tab.sort === view ? 'page' : undefined} // tells screen readers "you are here"
                >
                  {tab.label}
                </Link>
              ))}
            </div>
            {view === 'top' && (
              <div className="feed-tabs feed-tabs-periods">
                {PERIODS.map((p) => (
                  <Link
                    key={p.period}
                    href={`/top/${p.period}`}
                    className={p.period === period ? 'feed-tab feed-tab-active' : 'feed-tab'}
                    aria-current={p.period === period ? 'page' : undefined}
                  >
                    {p.label}
                  </Link>
                ))}
              </div>
            )}
          </nav>
        )}

        {sort === null ? (
          <NoResults feedType="curated" />
        ) : posts.length === 0 ? (
          <NoResults feedType={feed} />
        ) : (
          // key: switching tab or period gives a FRESH InfiniteFeed (page 1, empty cache state)
          <InfiniteFeed key={`${feed}-${sort}-${period}`} feed={feed} sort={sort} period={period} firstPage={posts} firstHasMore={hasMore} />
        )}
      </div>

      <RightSidebar loggedIn={loggedIn} posts={sidePosts} />
    </div>
  );
}