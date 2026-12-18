'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLikeComment } from './useComments';

// Both hearts are always in the button; CSS shows the outline one, or the red one when the button has "reacted"
const HEART_ICON = (
  <svg className="crayons-icon reaction-icon not-reacted" xmlns="http://www.w3.org/2000/svg" width="24" height="24" aria-hidden="true">
    <path d="M18.884 12.595l.01.011L12 19.5l-6.894-6.894.01-.01A4.875 4.875 0 0112 5.73a4.875 4.875 0 016.884 6.865zM6.431 7.037a3.375 3.375 0 000 4.773L12 17.38l5.569-5.569a3.375 3.375 0 10-4.773-4.773L9.613 10.22l-1.06-1.062 2.371-2.372a3.375 3.375 0 00-4.492.25v.001z" />
  </svg>
);
const HEART_FILLED_ICON = (
  <svg className="crayons-icon reaction-icon--like reaction-icon reacted" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5.116 12.595a4.875 4.875 0 015.56-7.68h-.002L7.493 8.098l1.06 1.061 3.181-3.182a4.875 4.875 0 016.895 6.894L12 19.5l-6.894-6.894.01-.01z" />
  </svg>
);

type Props = { id: string; likesCount: number; liked: boolean; loggedIn: boolean };

// A comment's Like button (Forem comments_helper + commentsPage.js): no number at 0, "1 like", "2 likes"
export function CommentLike({ id, likesCount, liked, loggedIn }: Props) {
  const router = useRouter();
  const [state, setState] = useState({ liked, count: likesCount });
  const like = useLikeComment(id);

  function toggle() {
    if (!loggedIn) {
      router.push('/login'); // dev.to opens its login popup
      return;
    }
    const before = state;
    // optimistic: show the result now, fix it with the server's answer, or undo on an error
    setState({ liked: !before.liked, count: before.count + (before.liked ? -1 : 1) });
    like.mutate(undefined, {
      onSuccess: (res) => setState({ liked: res.result === 'create', count: res.likesCount }),
      onError: (error) => {
        setState(before);
        window.alert(error.message);
      },
    });
  }

  const { count } = state;
  const className = [
    'crayons-tooltip__activator crayons-btn crayons-btn--ghost',
    count === 0 ? 'crayons-btn--icon' : 'crayons-btn--icon-left', // Forem swaps these when the count hits 0
    'crayons-btn--s comment-footer-btn reaction-like reaction-button',
    state.liked && 'reacted',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      id={`button-for-comment-${id}`}
      aria-label="like"
      aria-pressed={state.liked}
      disabled={like.isPending} // Forem: no second click until the first is saved
      onClick={toggle}
      className={className}
    >
      {HEART_ICON}
      {HEART_FILLED_ICON}
      {count > 0 && (
        <>
          <span className="reactions-count">{count}</span>
          <span className="reactions-label">&nbsp;{count === 1 ? 'like' : 'likes'}</span>
        </>
      )}
      <span className="crayons-tooltip__content">Like</span>
    </button>
  );
}