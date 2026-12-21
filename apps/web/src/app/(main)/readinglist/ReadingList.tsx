'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { PostCard } from '@devto/contract';

// "Dec 15", or "Dec 15 '25" for another year (Forem readable_publish_date)
function shortDate(iso: string) {
  const date = new Date(iso);
  const text = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const year = date.getUTCFullYear();
  return year === new Date().getUTCFullYear() ? text : `${text} '${String(year).slice(2)}`;
}

const DOT = <span className="readinglist-dot"> • </span>;

function Item({ post }: { post: PostCard }) {
  const profile = `/${post.author.username}`;
  return (
    <article className="readinglist-item">
      <Link href={profile} className="crayons-avatar">
        {post.author.avatarUrl && <img className="crayons-avatar__image" src={post.author.avatarUrl} alt={post.author.name} />}
      </Link>
      <div className="readinglist-item__body">
        <Link href={`${profile}/${post.slug}`}>
          <h2>{post.title}</h2>
        </Link>
        <p>
          <Link href={profile} className="readinglist-item__author">{post.author.name}</Link>
          {DOT}
          {shortDate(post.createdAt)}
          {DOT}
          {Math.max(1, post.readingTime)} min read
          {post.tags.length > 0 && DOT}
          {post.tags.map((tag) => (
            <Link key={tag} href={`/t/${tag}`} className="readinglist-tag">#{tag}</Link>
          ))}
        </p>
      </div>
    </article>
  );
}

export function ReadingList({ posts }: { posts: PostCard[] }) {
  const [tag, setTag] = useState(''); // '' = all tags
  const [query, setQuery] = useState('');

  // worked out from the state on every redraw, so no extra useState for them
  const tags = [...new Set(posts.flatMap((p) => p.tags))].sort();
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = posts.filter((p) => {
    const text = [p.title, p.author.name, ...p.tags].join(' ').toLowerCase();
    return (!tag || p.tags.includes(tag)) && words.every((word) => text.includes(word));
  });

  return (
    <div className="readinglist-page">
      <header className="readinglist-header">
        <h1>Reading list ({shown.length})</h1>
        <input
          className="readinglist-search"
          type="text"
          placeholder="Search..."
          aria-label="Filter reading list by text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </header>

      <nav className="readinglist-tags" aria-label="Filter by tag">
        <ul>
          <li>
            <button type="button" aria-pressed={!tag} onClick={() => setTag('')}>All tags</button>
          </li>
          {tags.map((t) => (
            <li key={t}>
              <button type="button" aria-pressed={tag === t} onClick={() => setTag(t)}>#{t}</button>
            </li>
          ))}
        </ul>
      </nav>

      <section className="readinglist-items">
        {shown.length > 0 ? (
          shown.map((post) => <Item key={post.id} post={post} />)
        ) : (
          <div className="readinglist-empty">
            <h2>{tag || words.length ? 'Nothing with this filter 🤔' : 'Your reading list is empty'}</h2>
            <p>
              Click the{' '}
              <b>
                bookmark reaction
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 2h14a1 1 0 011 1v19.143a.5.5 0 01-.766.424L12 18.03l-7.234 4.536A.5.5 0 014 22.143V3a1 1 0 011-1zm13 2H6v15.432l6-3.761 6 3.761V4z" />
                </svg>
              </b>
              when viewing a post to add it to your reading list.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}