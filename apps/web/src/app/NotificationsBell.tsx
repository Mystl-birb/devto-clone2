'use client';

import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { browserApi } from '../lib/browserApi';
import { usePathname } from 'next/navigation';

// Forem layouts/_top_bar: a#notifications-link + span.c-indicator (the red number, "50+" above 50)
export function NotificationsBell() {
  const onPage = usePathname().startsWith('/notifications'); // also true on /notifications/comments
  const queryClient = useQueryClient();
  const { data: count = 0 } = useQuery({
    queryKey: ['notificationsCount'],
    queryFn: async () => {
      const res = await browserApi.notifications.count();
      return res.status === 200 ? res.body.count : 0;
    },
  });

  return (
    <Link
      href="/notifications"
      id="notifications-link"
      className="notifications-bell"
      aria-label="Notifications"
      aria-current={onPage ? 'page' : undefined} // the CSS draws the grey box from this
      onClick={() => queryClient.setQueryData(['notificationsCount'], 0)} // Forem hides the number on click
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20 17h2v2H2v-2h2v-7a8 8 0 1116 0v7zm-2 0v-7a6 6 0 10-12 0v7h12zm-9 4h6v2H9v-2z" />
      </svg>
      {count > 0 && <span className="notifications-count">{count > 50 ? '50+' : count}</span>}
    </Link>
  );
}