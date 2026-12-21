import Link from 'next/link';
import type { PostCard as PostCardData } from '@devto/contract';
import { REACTIONS } from '../../lib/reactions';
import { SaveButton } from './SaveButton';
import { tagColor } from './TagLink';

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
  const quickie = post.typeOf === 'status'; // a Quickie: just its text, no tags, no reading time (dev.to)

  return (
    <article className="story">
      <div className={quickie ? 'story-body story-body-status' : 'story-body'}>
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
          <h2 className={quickie ? 'story-title story-title-status' : 'story-title'}>
            <Link href={url}>
              {quickie
                ? // each line of a Quickie is its own paragraph (dev.to: .quickie-paragraph)
                  post.title
                    .split(/\n+/)
                    .filter((line) => line.trim())
                    .map((line, i) => (
                      <span key={i} className="quickie-paragraph">
                        {line}
                      </span>
                    ))
                : post.title}
            </Link>
          </h2>

          {!quickie && (
            <div className="story-tags">
              {post.tags.map((tag) => (
                <Link key={tag} href={`/t/${tag}`} className="story-tag" style={tagColor(post.tagColors[tag])}>
                  <span className="story-tag-hash">#</span>
                  {tag}
                </Link>
              ))}
            </div>
          )}

          <div className="story-bottom">
            {/* NEW: reactions + comments, like dev.to */}
            <div className="story-details">
              {/* dev.to hides the reactions button completely when there are none */}
              {post.reactionsCount > 0 && (
                <Link href={url} className="story-btn">
                                      <div className="multiple_reactions_aggregate">
                    {/* the top 3 kinds as overlapping circles. dir="rtl" lays them out right-to-left, so dev.to
                        reverses the list first: the most used one ends up on the LEFT, drawn on top */}
                    <span className="multiple_reactions_icons_container" dir="rtl">
                      {[...post.topReactions].reverse().map((category) => {
                        const r = REACTIONS.find((x) => x.category === category)!; // ! = it's always in the list
                        return (
                          <span key={category} className="crayons_icon_container">
                            <img src={r.icon} width={18} height={18} alt={r.name} />
                          </span>
                        );
                      })}
                    </span>
                    <span className="aggregate_reactions_counter">
                      {post.reactionsCount}
                      <span className="story-btn-label">&nbsp;{plural(post.reactionsCount, 'reaction')}</span>
                    </span>
                  </div>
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
                      <div className="story-save">
              <small>{quickie ? '' : `${post.readingTime} min read`}</small>
              <SaveButton postId={post.id} title={post.title} author={post.author.username} />
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}