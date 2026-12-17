import Link from 'next/link';
import type { PostLink } from '@devto/contract';

// The right column of the home page (only visible from 1024px wide, like dev.to)
export function RightSidebar({ trending }: { trending: PostLink[] }) {
  return (
    <aside className="right-sidebar">
      {trending.length > 0 && (
        <section className="widget">
          <header className="widget-header">
            <h4>trending guides/resources</h4>
          </header>
          <div className="widget-body">
            {trending.map((post) => (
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