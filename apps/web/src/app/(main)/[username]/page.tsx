import { cache } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getMe, serverApi } from '../../../lib/api';
import { PostCard } from '../PostCard';
import Link from 'next/link';
import { FollowButton } from './FollowButton';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ username: string }> };

// Forem's icons (cake = joined, post / comment / tag = the sidebar numbers, "..." = more)
const CAKE_ICON = (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M8 6v3.999h3V6h2v3.999h3V6h2v3.999L19 10a3 3 0 012.995 2.824L22 13v1c0 1.014-.377 1.94-.999 2.645L21 21a1 1 0 01-1 1H4a1 1 0 01-1-1v-4.36a4.025 4.025 0 01-.972-2.182l-.022-.253L2 14v-1a3 3 0 012.824-2.995L5 10l1-.001V6h2zm11 6H5a1 1 0 00-.993.883L4 13v.971l.003.147a2 2 0 003.303 1.4c.363-.312.602-.744.674-1.218l.015-.153.005-.176c.036-1.248 1.827-1.293 1.989-.134l.01.134.004.147a2 2 0 003.992.031l.012-.282c.124-1.156 1.862-1.156 1.986 0l.012.282a2 2 0 003.99 0L20 14v-1a1 1 0 00-.883-.993L19 12zM7 1c1.32.871 1.663 2.088 1.449 2.888a1.5 1.5 0 11-2.898-.776C5.85 2.002 7 2.5 7 1zm5 0c1.32.871 1.663 2.088 1.449 2.888a1.5 1.5 0 01-2.898-.776C10.85 2.002 12 2.5 12 1zm5 0c1.32.871 1.663 2.088 1.449 2.888a1.5 1.5 0 01-2.898-.776C15.85 2.002 17 2.5 17 1z" />
  </svg>
);
const POST_ICON = (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M19 22H5a3 3 0 01-3-3V3a1 1 0 011-1h14a1 1 0 011 1v12h4v4a3 3 0 01-3 3zm-1-5v2a1 1 0 002 0v-2h-2zm-2 3V4H4v15a1 1 0 001 1h11zM6 7h8v2H6V7zm0 4h8v2H6v-2zm0 4h5v2H6v-2z" />
  </svg>
);
const COMMENT_ICON = (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M10 3h4a8 8 0 010 16v3.5c-5-2-12-5-12-11.5a8 8 0 018-8zm2 14h2a6 6 0 000-12h-4a6 6 0 00-6 6c0 3.61 2.462 5.966 8 8.48V17z" />
  </svg>
);
const TAG_ICON = (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M7.784 14l.42-4H4V8h4.415l.525-5h2.011l-.525 5h3.989l.525-5h2.011l-.525 5H20v2h-3.784l-.42 4H20v2h-4.415l-.525 5h-2.011l.525-5H9.585l-.525 5H7.049l.525-5H4v-2h3.784zm2.011 0h3.99l.42-4h-3.99l-.42 4z" />
  </svg>
);
const MORE_ICON = (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    <path fillRule="evenodd" clipRule="evenodd" d="M7 12a2 2 0 11-4 0 2 2 0 014 0zm7 0a2 2 0 11-4 0 2 2 0 014 0zm5 2a2 2 0 100-4 2 2 0 000 4z" />
  </svg>
);

const metaIcon = (d: string) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);
const LOCATION_ICON = metaIcon('M18.364 17.364L12 23.728l-6.364-6.364a9 9 0 1112.728 0zM12 13a2 2 0 100-4 2 2 0 000 4z');
const EMAIL_ICON = metaIcon('M3 3h18a1 1 0 011 1v16a1 1 0 01-1 1H3a1 1 0 01-1-1V4a1 1 0 011-1zm9.06 8.683L5.648 6.238 4.353 7.762l7.72 6.555 7.581-6.56-1.308-1.513-6.285 5.439h-.001z');
const WEBSITE_ICON = metaIcon('M10.667 8v1.333H7.333v7.334h7.334v-3.334H16v4a.666.666 0 01-.667.667H6.667A.666.666 0 016 17.333V8.667A.667.667 0 016.667 8h4zM18 6v5.333h-1.333V8.275l-5.196 5.196-.942-.942 5.194-5.196h-3.056V6H18z');

// cache(): the title and the page both need the profile -> ask the API once per request
const getProfile = cache(async (username: string) => {
  const api = await serverApi();
  const res = await api.users.profile({ params: { username } });
  return res.status === 200 ? res.body : null;
});

// Forem: the browser tab shows the user's name
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const profile = await getProfile(username);
  return { title: profile ? `${profile.name} - DEV Community` : 'Not Found - DEV Community' };
}

// "Dec 15, 2026" (always with the year, like dev.to's "Joined on")
function joinedDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

// Forem's en.yml: "1 post published" / "2 posts published"
const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export default async function ProfilePage({ params }: Props) {
  const { username } = await params;
  const [profile, me] = await Promise.all([getProfile(username), getMe()]);
  if (!profile) notFound();
  const isMe = me?.username === profile.username;
    const api = await serverApi();
  const followRes = isMe ? null : await api.follows.status({ params: { username } });
  const follow = followRes?.status === 200 ? followRes.body : { following: false, followsMe: false };

  return (
    // dev.to puts the user's brand colour in --profile-brand-color (black unless they picked one; we don't store it)
    <div style={{ '--profile-brand-color': '#000000' } as React.CSSProperties}>
      <div className="brand-bg">
        <div className="profile-layout">
          <header className="profile-header">
            <div className="profile-header__top">
              <span className="profile-avatar">
                {profile.avatarUrl && <img src={profile.avatarUrl} width={128} height={128} alt={`${profile.name} profile picture`} />}
              </span>
              {/* placeholders: following and editing your profile come later */}
              <div className="profile-header__actions">
                {isMe ? (
                  <Link href="/settings" className="profile-btn">Edit profile</Link>
                ) : (
                  <>
                    <FollowButton
                      username={profile.username}
                      name={profile.name}
                      loggedIn={!!me}
                      initialFollowing={follow.following}
                      followsMe={follow.followsMe}
                    />
                    <button type="button" className="profile-more-btn" aria-label="More options">
                      {MORE_ICON}
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="profile-header__details">
              <div className="profile-name-wrap">
                <h1 className="profile-name">{profile.name}</h1>
              </div>
                {profile.bio && <p className="profile-bio">{profile.bio}</p>}
              <div className="profile-header__meta">
                {profile.location && (
                  <span className="profile-header__meta__item">
                    {LOCATION_ICON}
                    <span>{profile.location}</span>
                  </span>
                )}
                <span className="profile-header__meta__item">
                  {CAKE_ICON}
                  <span>
                    Joined on&nbsp;<time dateTime={profile.joinedAt}>{joinedDate(profile.joinedAt)}</time>
                  </span>
                </span>
                {profile.email && (
                  <a href={`mailto:${profile.email}`} className="profile-header__meta__item">
                    {EMAIL_ICON}
                    <span>{profile.email}</span>
                  </a>
                )}
                {profile.websiteUrl && (
                  <a href={profile.websiteUrl} target="_blank" rel="noopener me" className="profile-header__meta__item">
                    {WEBSITE_ICON}
                    <span>{profile.websiteUrl}</span>
                  </a>
                )}
              </div>
            </div>
          </header>
        </div>
      </div>

      <div className="profile-columns">
        <div className="profile-sidebar">
          <div className="profile-stats">
            <div className="profile-stat">
              {POST_ICON}
              {count(profile.postsCount, 'post', 'posts')} published
            </div>
            <div className="profile-stat">
              {COMMENT_ICON}
              {count(profile.commentsCount, 'comment', 'comments')} written
            </div>
            {/* following tags isn't built yet */}
            <div className="profile-stat">
              {TAG_ICON}
              {count(profile.tagsCount, 'tag', 'tags')} followed
            </div>
          </div>
        </div>

        <div>
          {profile.posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      </div>
    </div>
  );
}