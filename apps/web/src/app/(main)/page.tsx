import { serverApi } from '../../lib/api';
import { LeftSidebar } from './LeftSidebar';
import { InfiniteFeed } from './InfiniteFeed';

export const dynamic = 'force-dynamic'; // render on every request, not once at build

export default async function HomePage() {
  const api = await serverApi();
  const res = await api.posts.list({ query: { page: 1 } });
  const posts = res.status === 200 ? res.body.posts : [];
  const hasMore = res.status === 200 ? res.body.hasMore : false;

  return (
    <div className="home">
      <LeftSidebar />

      <div className="feed">
        <nav className="feed-tabs">
          <a className="feed-tab feed-tab-active" href="/">Relevant</a>
          <a className="feed-tab" href="/">Latest</a>
          <a className="feed-tab" href="/">Top</a>
        </nav>

        {posts.length === 0 && <p className="feed-empty">No posts yet.</p>}
        {/* server renders page 1 (fast + good for Google), the browser loads the rest */}
        <InfiniteFeed firstPage={posts} firstHasMore={hasMore} />
      </div>

      <aside className="right-sidebar">{/* Lesson later: "Active discussions" etc. */}</aside>
    </div>
  );
}