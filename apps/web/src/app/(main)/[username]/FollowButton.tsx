'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { browserApi } from '../../../lib/browserApi';

type Props = { username: string; name: string; loggedIn: boolean; initialFollowing: boolean; followsMe: boolean };

export function FollowButton({ username, name, loggedIn, initialFollowing, followsMe }: Props) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [following, setFollowing] = useState(initialFollowing);

  const update = useMutation({
    mutationFn: async (verb: 'follow' | 'unfollow') => {
      const res = await browserApi.follows.update({ body: { username, verb } });
      if (res.status !== 200) throw new Error('Could not follow');
    },
    onMutate: (verb) => setFollowing(verb === 'follow'), // optimistic: change the button now
    onError: (_error, verb) => setFollowing(verb !== 'follow'), // it failed: change it back
    onSuccess: () => {
      // inactive = feeds that aren't on screen now: they load again on your next visit
      queryClient.removeQueries({ queryKey: ['posts', 'feed'], type: 'inactive' });
      router.refresh(); // drop pages Next remembered with the old answer
    },
  });

  function onClick() {
    if (!loggedIn) router.push('/login'); // dev.to opens its login popup here
    else update.mutate(following ? 'unfollow' : 'follow');
  }

  return (
    <button
      type="button"
      className="profile-btn"
      aria-label={`Follow user: ${name}`}
      aria-pressed={following}
      disabled={update.isPending}
      onClick={onClick}
    >
      {following ? 'Following' : followsMe ? 'Follow back' : 'Follow'}
    </button>
  );
}