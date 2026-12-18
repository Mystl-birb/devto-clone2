import Link from 'next/link';
import type { PostLink } from '@devto/contract';

// "1 comment" but "2 comments"
function comments(count: number) {
  return count === 1 ? '1 comment' : `${count} comments`;
}

// The right column of the home page (only visible from 1024px wide, like dev.to).
// Logged out: "trending guides/resources". Logged in: "Active discussions" (Forem: #active-discussions).
export function RightSidebar({
  loggedIn,
  posts,
}: {
  loggedIn: boolean;
  posts: (PostLink & { commentsCount?: number })[]; // discussions also carry their comment count
}) {
  if (loggedIn) {
    return (
      <aside className="right-sidebar">
        {posts.length > 0 && (
          <section className="side-card" id="active-discussions">
            <header className="side-card-header">
              <h3>Active discussions</h3>
            </header>
            <div>
              {posts.map((post) => (
                <Link key={post.id} href={`/${post.username}/${post.slug}`} className="side-card-link">
                  {post.title}
                  <div className="side-card-link-secondary">{comments(post.commentsCount ?? 0)}</div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </aside>
    );
  }

  return (
    <aside className="right-sidebar">
      {posts.length > 0 && (
        <section className="widget">
          <header className="widget-header">
            <h4>trending guides/resources</h4>
          </header>
          <div className="widget-body">
            {posts.map((post) => (
              <Link key={post.id} href={`/${post.username}/${post.slug}`} className="widget-link">
                {post.title}
              </Link>
            ))}
          </div>
        </section>
      )}
    </aside>
  );
}