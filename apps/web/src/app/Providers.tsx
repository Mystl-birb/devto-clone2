'use client';

import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Gives every client component on the site access to ONE shared TanStack Query cache.
export function Providers({ children }: { children: React.ReactNode }) {
  // useState(() => ...) creates the client once per browser tab, and never again on re-render
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // data counts as "fresh" for 60s: no instant re-download of what the server just sent us
            staleTime: 5 * 60 * 1000,
          },
        },
      }),
  );

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}