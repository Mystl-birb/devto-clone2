'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { browserApi } from '../../lib/browserApi';

type Saved = { username: string; postIds: string[] } | null; // null = logged out
const KEY = ['readingListIds'];

// The bookmark on a feed card (Forem SaveButton.jsx): only when logged in, and not on your own posts
export function SaveButton({ postId, title, author }: { postId: string; title: string; author: string }) {
  const queryClient = useQueryClient();

  // every card asks, but the same queryKey = ONE request, shared by all of them
  const { data } = useQuery<Saved>({
    queryKey: KEY,
    queryFn: async () => {
      const res = await browserApi.readingList.ids();
      return res.status === 200 ? res.body : null;
    },
  });

  const toggle = useMutation({
    mutationFn: async () => {
      const res = await browserApi.reactions.toggle({ body: { postId, category: 'readinglist' } });
      if (res.status !== 200) throw new Error('Could not save the post');
    },
    // optimistic: fill the bookmark now, before the server answers
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: KEY });
      const before = queryClient.getQueryData<Saved>(KEY);
      if (before) {
        const postIds = before.postIds.includes(postId)
          ? before.postIds.filter((id) => id !== postId)
          : [...before.postIds, postId];
        queryClient.setQueryData<Saved>(KEY, { ...before, postIds });
      }
      return { before };
    },
    onError: (_error, _variables, context) => queryClient.setQueryData(KEY, context?.before), // undo
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: KEY });
      queryClient.invalidateQueries({ queryKey: ['reactions', postId] }); // the post page's Save button
    },
  });

  if (!data || data.username === author) return null;
  const saved = data.postIds.includes(postId);

  return (
    <button
      type="button"
      className="story-save-btn"
      title={`Save post ${title} to reading list`}
      aria-label={`Save post ${title} to reading list`}
      aria-pressed={saved}
      disabled={toggle.isPending}
      onClick={() => toggle.mutate()}
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        {saved ? (
          <path d="M6.75 4.5h10.5a.75.75 0 01.75.75v14.357a.375.375 0 01-.575.318L12 16.523l-5.426 3.401A.375.375 0 016 19.607V5.25a.75.75 0 01.75-.75z" />
        ) : (
          <path d="M6.75 4.5h10.5a.75.75 0 01.75.75v14.357a.375.375 0 01-.575.318L12 16.523l-5.426 3.401A.375.375 0 016 19.607V5.25a.75.75 0 01.75-.75zM16.5 6h-9v11.574l4.5-2.82 4.5 2.82V6z" />
        )}
      </svg>
    </button>
  );
}