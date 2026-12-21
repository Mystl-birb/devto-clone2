'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ReactionCategory, Reactions } from '@devto/contract';
import { browserApi } from '../../../../lib/browserApi';

export { REACTIONS } from '../../../../lib/reactions'; // re-exported, so the two components import everything from here

// Clicking flips ONE category: add it (+1) if it isn't yours yet, otherwise remove it (-1)
function flip(data: Reactions, category: ReactionCategory): Reactions {
  const had = data.mine.includes(category);
  return {
    counts: { ...data.counts, [category]: (data.counts[category] ?? 0) + (had ? -1 : 1) },
    mine: had ? data.mine.filter((c) => c !== category) : [...data.mine, category],
  };
}

// Everything about one post's reactions: the numbers, yours, and react().
// The left column AND the row under the title both call this: same queryKey = same cache,
// so clicking the unicorn in one place updates the other instantly.
export function useReactions(postId: string, loggedIn: boolean) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const queryKey = ['reactions', postId];

  // Like dev.to, the numbers are loaded by the browser after the page shows (GET /api/reactions?postId=...)
  const { data } = useQuery({
    queryKey,
    queryFn: async () => {
      const res = await browserApi.reactions.get({ query: { postId } });
      if (res.status !== 200) throw new Error('Could not load reactions');
      return res.body;
    },
  });

  const toggle = useMutation({
    mutationFn: async (category: ReactionCategory) => {
      const res = await browserApi.reactions.toggle({ body: { postId, category } });
      if (res.status !== 200) throw new Error('Could not save your reaction');
      return res.body;
    },
    // "optimistic update": change the screen now, before the server answers
    onMutate: async (category) => {
      await queryClient.cancelQueries({ queryKey }); // a reload still on its way would overwrite our change
      const before = queryClient.getQueryData<Reactions>(queryKey);
      if (before) queryClient.setQueryData<Reactions>(queryKey, flip(before, category));
      return { before }; // handed to onError as `context`
    },
    // the server said no: put the old numbers back (dev.to flips the button back too)
    onError: (_error, _category, context) => {
      if (context?.before) queryClient.setQueryData(queryKey, context.before);
    },
    // worked or not: reload the real numbers, and the feed's cards
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['readingListIds'] });
    },
  });

  // reactions you just clicked ON get dev.to's "pop" animation (not the ones already there on page load)
  const [popped, setPopped] = useState<ReactionCategory[]>([]);

  function react(category: ReactionCategory) {
    // dev.to opens a "Log in to continue" popup here; we don't have that popup, so we go to the login page
    if (!loggedIn) {
      router.push('/login');
      return;
    }
    const adding = !data?.mine.includes(category);
    setPopped((p) => (adding ? [...p, category] : p.filter((c) => c !== category)));
    toggle.mutate(category);
  }

  return {
    counts: data?.counts, // undefined until loaded
    mine: data?.mine ?? [],
    react,
    popped,
    busy: (category: ReactionCategory) => toggle.isPending && toggle.variables === category, // dev.to disables it meanwhile
  };
}

// "a b c" from the parts that are switched on, e.g. cls('x', true && 'y', false && 'z') -> "x y"
export const cls = (...parts: (string | false)[]) => parts.filter(Boolean).join(' ');