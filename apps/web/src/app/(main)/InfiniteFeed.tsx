'use client';

import { useEffect, useRef } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import type { FeedSort, PostCard as PostCardData, TopPeriod } from '@devto/contract';
import { browserApi } from '../../lib/browserApi';
import { PostCard } from './PostCard';

// Shows the first page (rendered by the server), then loads the next page
// in the browser every time you scroll near the bottom.
export function InfiniteFeed({
  sort,
  period,
  tag,
  feed = 'discover',
  firstPage,
  firstHasMore,
}: {
  sort: FeedSort;
  period: TopPeriod;
  tag?: string;
  feed?: 'discover' | 'following';
  firstPage: PostCardData[];
  firstHasMore: boolean;
}) {
  const bottomRef = useRef<HTMLDivElement>(null); // an invisible box at the end of the list

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isError } = useInfiniteQuery({
    queryKey: ['posts', 'feed', feed, sort, period, tag], // the cache "name": each tab, Top range and tag has its own list
    queryFn: async ({ pageParam }) => {
      const res = await browserApi.posts.list({ query: { page: pageParam, feed, sort, period, tag } });
      if (res.status !== 200) throw new Error('Could not load posts'); // throwing = TanStack marks it as an error
      return res.body; // { posts, hasMore }
    },
    initialPageParam: 1,
    // after each page: which page comes next? undefined = "no more pages"
    getNextPageParam: (lastPage, _allPages, lastPageParam) => (lastPage.hasMore ? lastPageParam + 1 : undefined),
    // page 1 already came from the server: start the cache with it instead of downloading it again
    initialData: { pages: [{ posts: firstPage, hasMore: firstHasMore }], pageParams: [1] },
  });

  // When the invisible box comes into view, ask for the next page
  useEffect(() => {
    const bottom = bottomRef.current;
    if (!bottom || !hasNextPage) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isFetchingNextPage) fetchNextPage();
      },
      { rootMargin: '600px' }, // start loading 600px BEFORE the bottom, so you never see it wait
    );
    observer.observe(bottom);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const posts = data.pages.flatMap((page) => page.posts); // [[20 posts], [20 posts]] -> [40 posts]

  return (
    <>
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
      {isError && <div className="feed-loading">Couldn't load more posts.</div>}
      {hasNextPage && (
        <div ref={bottomRef} className="feed-loading">
          {isFetchingNextPage ? 'Loading…' : ''}
        </div>
      )}
    </>
  );
}