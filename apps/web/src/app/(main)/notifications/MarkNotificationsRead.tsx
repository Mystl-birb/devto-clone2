'use client';

import { useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { browserApi } from '../../../lib/browserApi';

// Forem initializeNotifications: 450ms after the page opens, everything is marked read.
// The page was already drawn, so the blue "unseen" bars stay until the next visit.
export function MarkNotificationsRead() {
  const queryClient = useQueryClient();
  const { mutate } = useMutation({
    mutationFn: () => browserApi.notifications.read(),
    onSuccess: () => queryClient.setQueryData(['notificationsCount'], 0),
  });

  useEffect(() => {
    const timer = setTimeout(() => mutate(), 450);
    return () => clearTimeout(timer); // left the page before 450ms: don't mark
  }, [mutate]);

  return null; // draws nothing, only does something
}