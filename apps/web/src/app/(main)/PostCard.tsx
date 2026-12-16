import Link from 'next/link';
import type { PostCard as PostCardData } from '@devto/contract';

// month - day like the real web
function shortDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function PostCard({ post }: { post: PostCardData }) {
  const url = `/${post.author.username}/${post.slug}`;

  return (
    <article className="story">
      <div className="story-body">
        <div className="story-top">
          {post.author.avatarUrl ? (
            <img className="story-avatar" src={post.author.avatarUrl} alt={post.author.name} width={32} height={32} />
          ) : (
            <span className="story-avatar story-avatar-letter">{post.author.name[0].toUpperCase()}</span>
          )}
          <div>
            <div className="story-author-row">
              <Link href={`/${post.author.username}`} className="story-author">
                {post.author.name}
              </Link>
            </div>
            <time className="story-date" dateTime={post.createdAt}>
              {shortDate(post.createdAt)}
            </time>
          </div>
        </div>

        <div className="story-indention">
          <h2 className="story-title">
            <Link href={url}>{post.title}</Link>
          </h2>

          <div className="story-tags">
            {post.tags.map((tag) => (
              <Link key={tag} href={`/t/${tag}`} className="story-tag">
                <span className="story-tag-hash">#</span>
                {tag}
              </Link>
            ))}
          </div>

          <div className="story-bottom">
            <small>{post.readingTime} min read</small>
          </div>
        </div>
      </div>
    </article>
  );
}