'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Comment } from '@devto/contract';
import { browserApi } from '../../../../lib/browserApi';

// The post's comment count, shared by the left column and "Top comments (N)".
// It starts at the server's number; each comment you write adds 1 (Forem's updateCommentsCount).
// The query cache is used as shared memory: queryFn never needs to run, only setQueryData changes it.
export function useCommentsCount(postId: string, initial: number) {
  const { data } = useQuery({
    queryKey: ['commentsCount', postId],
    queryFn: () => initial,
    initialData: initial,
    staleTime: Infinity, // never refetch
    gcTime: 0, // forget it when you leave the page: the next visit starts from the server's number again
  });
  return data;
}

// Send a comment (or a reply, when parentId is set). onPosted gets the new comment to show it.
export function usePostComment(postId: string, parentId: string | null, onPosted: (comment: Comment) => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (bodyMarkdown: string) => {
      const res = await browserApi.comments.create({ body: { postId, parentId, bodyMarkdown } });
      if (res.status === 201) return res.body;
      const body = res.body as { message?: string } | undefined; // our API's error texts
      throw new Error(body?.message ?? 'Could not post your comment');
    },
    onSuccess: (comment) => {
      queryClient.setQueryData<number>(['commentsCount', postId], (n) => (n ?? 0) + 1);
      onPosted(comment);
    },
    // dev.to shows an error popup here; we don't have one yet
    onError: (error) => window.alert(error.message),
  });
}

// Preview: Markdown -> HTML on the server (the editor's endpoint), nothing is saved
export function usePreview() {
  return useMutation({
    mutationFn: async (bodyMarkdown: string) => {
      const res = await browserApi.posts.preview({ body: { bodyMarkdown } });
      if (res.status !== 200) throw new Error('Could not load the preview');
      return res.body.bodyHtml;
    },
  });
}