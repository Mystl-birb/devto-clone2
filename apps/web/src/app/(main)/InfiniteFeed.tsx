'use client';

import { useEffect, useRef, useState } from 'react';
import type { FeedSort, PostCard as PostCardData } from '@devto/contract';
import { browserApi } from '../../lib/browserApi';
import { PostCard } from './PostCard';

// Shows the first page (rendered by the server), then loads the next page
// in the browser every time you scroll near the bottom.
export function InfiniteFeed({
  sort,
  firstPage,
  firstHasMore,
}: {
  sort: FeedSort; // NEW: which tab we're on, so page 2, 3... use the same order as page 1
  firstPage: PostCardData[];
  firstHasMore: boolean;
}) {
  const [posts, setPosts] = useState(firstPage);
  const [page, setPage] = useState(1); // the last page we have
  const [hasMore, setHasMore] = useState(firstHasMore);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null); // an invisible box at the end of the list

  useEffect(() => {
    const bottom = bottomRef.current;
    if (!bottom || !hasMore) return;

    // IntersectionObserver = "tell me when this element comes into view"
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting || loading) return;
        setLoading(true);
        const res = await browserApi.posts.list({ query: { page: page + 1, sort } }); // NEW: + sort
        if (res.status === 200) {
          setPosts((old) => [...old, ...res.body.posts]); // add the new posts under the old ones
          setPage(page + 1);
          setHasMore(res.body.hasMore);
        }
        setLoading(false);
      },
      { rootMargin: '600px' }, // start loading 600px BEFORE the bottom, so you never see it wait
    );
    observer.observe(bottom);
    return () => observer.disconnect(); // clean up when page/hasMore change
  }, [page, hasMore, loading, sort]); // NEW: + sort

  return (
    <>
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
      {hasMore && <div ref={bottomRef} className="feed-loading">{loading ? 'Loading…' : ''}</div>}
    </>
  );
}