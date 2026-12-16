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
                    {/* dev.to's own image, downloaded into public/reactions/ */}
                    <img src="/reactions/sparkle-heart.svg" alt="" width={18} height={18} />
                  </span>
                  {post.reactionsCount}
                  <span className="story-btn-label">&nbsp;{plural(post.reactionsCount, 'reaction')}</span>
                </Link>
              )}
              <Link href={`${url}#comments`} className="story-btn">
                 {/* dev.to's comment icon (copied from its HTML with Playwright) */}
                <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M10.5 5h3a6 6 0 110 12v2.625c-3.75-1.5-9-3.75-9-8.625a6 6 0 016-6zM12 15.5h1.5a4.501 4.501 0 001.722-8.657A4.5 4.5 0 0013.5 6.5h-3A4.5 4.5 0 006 11c0 2.707 1.846 4.475 6 6.36V15.5z" />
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