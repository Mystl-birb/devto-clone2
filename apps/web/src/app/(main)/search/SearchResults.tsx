import Link from 'next/link';
import type { SearchComment, SearchPerson, SearchSort, Tag } from '@devto/contract';
import { getMe, serverApi } from '../../../lib/api';
import { Icon } from '../../new/icons';
import { PostCard } from '../PostCard';
import { tagColor } from '../TagLink';
import { FollowButton } from '../[username]/FollowButton';

const MAX_RESULTS = 60;

function PersonCard({ person, myUsername }: { person: SearchPerson; myUsername?: string }) {
  const url = `/${person.username}`;
  return (
    <article className="story search-card">
      <Link href={url} className="search-card__image">
        {person.avatarUrl ? (
          <img src={person.avatarUrl} alt={person.name} loading="lazy" />
        ) : (
          <span className="story-avatar-letter">{person.name[0].toUpperCase()}</span>
        )}
      </Link>
      <div>
        <h2>
          <Link href={url}>{person.name}</Link>
        </h2>
        <p className="search-card__username">@{person.username}</p>
      </div>
      {person.username === myUsername ? (
        <Link href="/settings" className="profile-btn">Edit profile</Link>
      ) : (
        <FollowButton
          username={person.username}
          name={person.name}
          loggedIn={!!myUsername}
          initialFollowing={person.following}
          followsMe={person.followsMe}
        />
      )}
    </article>
  );
}

function TagCard({ tag }: { tag: Tag }) {
  return (
    <article className="story search-card">
      <span className="search-card__hash" style={tagColor(tag.color)}>
        <Icon name="tag" />
      </span>
      <div>
        <h2>
          <Link href={`/t/${tag.name}`}>{tag.name}</Link>
        </h2>
        {tag.summary && <p className="search-card__summary">{tag.summary}</p>}
      </div>
    </article>
  );
}

function CommentCard({ comment }: { comment: SearchComment }) {
  const { author, path, title } = comment;
  return (
    <article className="story">
      <div className="story-body">
        <div className="story-top">
          {author.avatarUrl ? (
            <img className="story-avatar" src={author.avatarUrl} alt={author.name} width={32} height={32} />
          ) : (
            <span className="story-avatar story-avatar-letter">{author.name[0].toUpperCase()}</span>
          )}
          <Link href={`/${author.username}`} className="search-comment__author">{author.name}</Link>
        </div>
        <div className="story-indention">
          <h2 className="story-title">
            <Link href={path}>{title}</Link>
          </h2>
          <div className="story-tags" />
          <div className="story-bottom">
            <div className="story-details">
              <Link href={path} className="story-btn">
                <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M10.5 5h3a6 6 0 110 12v2.625c-3.75-1.5-9-3.75-9-8.625a6 6 0 016-6zM12 15.5h1.5a4.501 4.501 0 001.722-8.657A4.5 4.5 0 0013.5 6.5h-3A4.5 4.5 0 006 11c0 2.707 1.846 4.475 6 6.36V15.5z" />
                </svg>
                <span className="story-btn-label">Add Comment</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

// Asks the API for one tab's results and returns them as cards
async function loadCards(filter: string, q: string, sort: SearchSort) {
  const api = await serverApi();

  switch (filter) {
    case 'class_name:User': {
      const [res, me] = await Promise.all([api.search.people({ query: { q, sort } }), getMe()]);
      if (res.status !== 200) throw new Error('Search failed');
      return res.body.people.map((p) => <PersonCard key={p.username} person={p} myUsername={me?.username} />);
    }
    case 'class_name:Tag': {
      const res = await api.tags.list({ query: { q, sort: 'trending' } }); // the endpoint of the /tags page
      if (res.status !== 200) throw new Error('Search failed');
      return res.body.tags.slice(0, MAX_RESULTS).map((t) => <TagCard key={t.name} tag={t} />);
    }
    case 'class_name:Comment': {
      const res = await api.search.comments({ query: { q, sort } });
      if (res.status !== 200) throw new Error('Search failed');
      return res.body.comments.map((c) => <CommentCard key={c.id} comment={c} />);
    }
    case 'class_name:Organization':
      return []; // we have no organizations
    default: {
      const mine = filter === 'MY_POSTS' ? ('true' as const) : undefined;
      const res = await api.search.posts({ query: { q, sort, mine } });
      if (res.status !== 200) throw new Error('Search failed');
      // tagColors {}: dev.to's search results have a grey "#"
      return res.body.posts.map((p) => <PostCard key={p.id} post={{ ...p, tagColors: {} }} />);
    }
  }
}

export async function SearchResults({ filter, q, sort }: { filter: string; q: string; sort: SearchSort }) {
  if (!q) {
    return (
      <div className="search-empty">
        <strong>Let&apos;s kick off a search!</strong>
      </div>
    );
  }
  const cards = await loadCards(filter, q, sort);
  return cards.length > 0 ? <>{cards}</> : <div className="search-empty">No results match that query</div>;
}