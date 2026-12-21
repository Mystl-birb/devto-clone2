import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { browserApi } from '../../lib/browserApi';

// Follow or unfollow a tag. Used by the Follow button and the dashboard's cards.
export function useFollowTag(name: string) {
  const router = useRouter();
  return useMutation({
    mutationFn: async (verb: 'follow' | 'unfollow') => {
      const res = await browserApi.tags.follow({ body: { name, verb } });
      if (res.status !== 200) throw new Error('Could not update this tag');
    },
    onSuccess: () => router.refresh(), // the server builds the page again, with the new numbers
  });
}