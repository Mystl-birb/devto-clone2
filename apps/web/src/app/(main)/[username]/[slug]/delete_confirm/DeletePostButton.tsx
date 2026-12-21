'use client';

import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { browserApi } from '../../../../../lib/browserApi';

export function DeletePostButton({ postId }: { postId: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const remove = useMutation({
    mutationFn: async () => {
      const res = await browserApi.posts.remove({ params: { id: postId } });
      if (res.status !== 200) throw new Error('Could not delete the post');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] }); // the feed may still show it
      router.replace('/dashboard'); // replace, not push: Back shouldn't return to this page
    },
  });

  return (
    <>
      <button
        type="button"
        className="crayons-btn crayons-btn--danger"
        disabled={remove.isPending}
        onClick={() => remove.mutate()}
      >
        Delete
      </button>
      {remove.isError && <span role="alert"> {remove.error.message}</span>}
    </>
  );
}