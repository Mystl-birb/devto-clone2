import Link from 'next/link';
import { getMe } from '../lib/api';
import { UserMenu } from './UserMenu';
import { Suspense } from 'react';
import { SearchBox } from './SearchBox';
import { NotificationsBell } from './NotificationsBell';

// async = this server component can wait for data before rendering
export async function Header() {
  const me = await getMe();

  return (
    <header className="header">
      <div className="header-inner">
        <button className="header-menu-btn" type="button" aria-label="Open menu">
            {/* dev.to's menu icon (copied from its HTML with Playwright) */}
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 4h18v2H3V4zm0 7h18v2H3v-2zm0 7h18v2H3v-2z" />
          </svg>
</button>
        <Link href="/" className="logo">
          <img src="/devto-logo.webp" alt="DEV Community" width={50} height={40} />
        </Link>

        {/* useSearchParams (inside SearchBox) needs a Suspense around it */}
        <Suspense>
          <SearchBox />
        </Suspense>
        

               <div className="header-right">
          {me ? (
            <>
              <Link href="/new" className="btn btn-outline">Create Post</Link>
              <NotificationsBell />
              <UserMenu name={me.name} username={me.username} avatarUrl={me.avatarUrl} />
            </>
          ) : (
            <>
              <Link href="/login" className="btn">Log in</Link>
              <Link href="/login?state=new-user" className="btn btn-outline">Create account</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}