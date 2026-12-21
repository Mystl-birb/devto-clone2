'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFollowTag } from './useFollowTag';

// Follow + Hide on a tag (Forem: tags/TagButtonContainer.jsx). Hide is only for show.
export function TagButtons({ name, initialFollowing, loggedIn }: { name: string; initialFollowing: boolean; loggedIn: boolean }) {
  const router = useRouter();
  const [following, setFollowing] = useState(initialFollowing);
  const update = useFollowTag(name);

  function onFollow() {
    if (!loggedIn) return router.push('/login');
    setFollowing(!following); // optimistic: change the button now...
    update.mutate(following ? 'unfollow' : 'follow', {
      onError: () => setFollowing(following), // ...and change it back if it failed
    });
  }

  const label = following ? 'Following' : 'Follow';
  return (
    <div className="tag-buttons">
      <button
        type="button"
        className={following ? 'crayons-btn crayons-btn--outlined' : 'tag-btn tag-btn--primary'}
        aria-label={`${label} tag: ${name}`}
        aria-pressed={following}
        disabled={update.isPending}
        onClick={onFollow}
      >
        {label}
      </button>
      <button type="button" className="tag-btn" aria-label={`Hide tag: ${name}`}>
        Hide
      </button>
    </div>
  );
}