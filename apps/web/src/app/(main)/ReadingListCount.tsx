'use client';

import { useQuery } from '@tanstack/react-query';
import { browserApi } from '../../lib/browserApi';

// The number after "Reading List" in the left sidebar. Same queryKey as SaveButton: they share one request,
// and clicking a bookmark changes this number too.
export function ReadingListCount() {
  const { data } = useQuery({
    queryKey: ['readingListIds'],
    queryFn: async () => {
      const res = await browserApi.readingList.ids();
      return res.status === 200 ? res.body : null;
    },
  });
  const count = data?.postIds.length ?? 0;
  if (count === 0) return null; // dev.to shows no box for 0
  return <span className="reading-list-count">{count > 999 ? '999+' : count}</span>;
}