'use client';

import { useRouter } from 'next/navigation';
import { useDeleteComment } from '../../[slug]/useComments';

// The delete page's red button. Deleted -> back to the post (Forem redirects to the article too)
export function DeleteCommentButton({ commentId }: { commentId: string }) {
  const router = useRouter();
  const remove = useDeleteComment(commentId);
  return (
    <button
      type="button"
      className="crayons-btn crayons-btn--danger"
      disabled={remove.isPending}
      onClick={() => remove.mutate(undefined, { onSuccess: ({ postPath }) => router.push(postPath) })}
    >
      Delete
    </button>
  );
}