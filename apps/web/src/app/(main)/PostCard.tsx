import Link from 'next/link';
import type { PostCard as PostCardData } from '@devto/contract';

// month - day like the real web
function shortDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// "1 reaction" but "2 reactions"
function plural(count: number, word: string) {
  return count === 1 ? word : `${word}s`;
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
            {/* NEW: reactions + comments, like dev.to */}
            <div className="story-details">
              {/* dev.to hides the reactions button completely when there are none */}
              {post.reactionsCount > 0 && (
                <Link href={url} className="story-btn">
                  <span className="story-reaction-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="rgb(220, 38, 38)"
                        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                      />
                    </svg>
                  </span>
                  {post.reactionsCount}
                  <span className="story-btn-label">&nbsp;{plural(post.reactionsCount, 'reaction')}</span>
                </Link>
              )}
              <Link href={`${url}#comments`} className="story-btn">
                <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"
                  />
                </svg>
                {/* 0 comments -> "Add Comment", otherwise "12 comments" */}
                {post.commentsCount > 0 ? (
                  <>
                    {post.commentsCount}
                    <span className="story-btn-label">&nbsp;{plural(post.commentsCount, 'comment')}</span>
                  </>
                ) : (
                  <span className="story-btn-label">Add Comment</span>
                )}
              </Link>
            </div>
            <small>{post.readingTime} min read</small>
          </div>
        </div>
      </div>
    </article>
  );
}