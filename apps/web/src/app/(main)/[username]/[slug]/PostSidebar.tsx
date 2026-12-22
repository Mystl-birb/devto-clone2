import Link from 'next/link';
import type { PostSidebar as SidebarData, SidebarPost } from '@devto/contract';
import { FollowButton } from '../FollowButton';

// Rails truncate(text, length: 200): longer text -> the first 197 characters + "..."
function truncate(text: string, length: number) {
  return text.length > length ? `${text.slice(0, length - 3)}...` : text;
}

// "Dec 27, 2015", like the profile page
function joinedDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

// dev.to's twemoji fire icon (Forem app/assets/images/twemoji/fire.svg)
const FIRE_ICON = (
  <svg viewBox="0 0 44 44" width="24" height="24" role="img" aria-labelledby="sticky-hot-title">
    <title id="sticky-hot-title">Hot</title>
    <path fill="#F4900C" d="M39 23a16.96 16.96 0 00-1.04-5.868c-.46 5.389-3.333 8.157-6.335 6.868-2.812-1.208-.917-5.917-.777-8.164.236-3.809-.012-8.169-6.931-11.794 2.875 5.5.333 8.917-2.333 9.125-2.958.231-5.667-2.542-4.667-7.042-3.238 2.386-3.332 6.402-2.333 9 1.042 2.708-.042 4.958-2.583 5.208-2.84.28-4.418-3.041-2.963-8.333A16.936 16.936 0 005 23c0 9.389 7.611 17 17 17s17-7.611 17-17z" />
    <path fill="#FFCC4D" d="M32.394 27.999c.148 3.084-2.561 4.293-4.019 3.709-2.106-.843-1.541-2.291-2.083-5.291s-2.625-5.083-5.708-6c2.25 6.333-1.247 8.667-3.08 9.084-1.872.426-3.753-.001-3.968-4.007A11.964 11.964 0 0010 34c0 .368.023.73.055 1.09C13.125 38.124 17.342 40 22 40s8.875-1.876 11.945-4.91c.032-.36.055-.722.055-1.09 0-2.187-.584-4.236-1.606-6.001z" />
  </svg>
);

// "#devjournal #news" under a title: grey, with a fainter "#"
function Tags({ tags }: { tags: string[] }) {
  return (
    <div className="side-card-link-secondary">
      {tags.map((tag) => (
        <span key={tag} className="sticky-list__tag">
          <span>#</span>
          {tag}
        </span>
      ))}
    </div>
  );
}

function TrendingLink({ post }: { post: SidebarPost }) {
  const { author } = post;
  return (
    <Link href={post.path} className="side-card-link sticky-list__trending">
      {author.avatarUrl ? (
        <img src={author.avatarUrl} alt={`${author.name} profile image`} loading="lazy" />
      ) : (
        <span className="story-avatar-letter">{author.name[0].toUpperCase()}</span>
      )}
      <div>
        {post.title}
        <Tags tags={post.tags} />
      </div>
    </Link>
  );
}

type Props = {
  data: SidebarData;
  isMe: boolean; // is this my own post?
  loggedIn: boolean;
  following: boolean; // do I follow the author?
  followsMe: boolean;
};

export function PostSidebar({ data, isMe, loggedIn, following, followsMe }: Props) {
  const { author, moreFrom, trending } = data;
  const authorUrl = `/${author.username}`;

  return (
    <aside className="article-sidebar" aria-label="Author details">
      <div className="article-sticky">
        <div className="crayons-card--secondary author-card">
          <Link href={authorUrl} className="author-card__head">
            <span className="author-card__avatar">
              {author.avatarUrl ? (
                <img src={author.avatarUrl} alt="" loading="lazy" />
              ) : (
                <span className="story-avatar-letter">{author.name[0].toUpperCase()}</span>
              )}
            </span>
            <span className="crayons-link author-card__name">{author.name}</span>
          </Link>

          <div>
            {isMe ? (
              <Link href="/settings" className="profile-btn">Edit profile</Link>
            ) : (
              <FollowButton
                username={author.username}
                name={author.name}
                loggedIn={loggedIn}
                initialFollowing={following}
                followsMe={followsMe}
              />
            )}
          </div>

          {author.bio && <div className="author-card__bio">{truncate(author.bio, 200)}</div>}

          <ul className="author-card__details">
            {author.location && (
              <li>
                <div className="author-card__key">Location</div>
                <div>{author.location}</div>
              </li>
            )}
            <li>
              <div className="author-card__key">Joined</div>
              <div>
                <time dateTime={author.joinedAt}>{joinedDate(author.joinedAt)}</time>
              </div>
            </li>
          </ul>
        </div>

        {moreFrom.length > 0 ? (
          <div className="crayons-card--secondary sticky-list">
            <header className="sticky-list__header">
              <h3>
                More from <Link href={authorUrl}>{author.name}</Link>
              </h3>
            </header>
            <div>
              {moreFrom.map((post) => (
                <Link key={post.path} href={post.path} className="side-card-link">
                  {post.title}
                  <Tags tags={post.tags} />
                </Link>
              ))}
            </div>
          </div>
        ) : (
          trending.length > 0 && (
            <div className="crayons-card--secondary sticky-list">
              <header className="sticky-list__header">
                <h3 className="sticky-list__title-l">
                  Trending on <Link href="/">DEV Community</Link> {FIRE_ICON}
                </h3>
              </header>
              <div>
                {trending.map((post) => (
                  <TrendingLink key={post.path} post={post} />
                ))}
              </div>
            </div>
          )
        )}
      </div>
    </aside>
  );
}