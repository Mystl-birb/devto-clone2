import Link from 'next/link';
import { getMe } from '../lib/api';
import { LogoutButton } from './LogoutButton';
import { SearchIcon, AlgoliaIcon } from './headerIcons';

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

        {/* the wrapper is the positioning box for the icon and the Algolia text */}
        <form className="search-wrap" action="/search">
          <SearchIcon className="search-icon" />
          <input className="search" name="q" placeholder="Search..." />
          <span className="search-powered">
            {/* {' '} = the space dev.to has between the text and the logo (JSX drops line-break spaces) */}
            Powered by Algolia{' '}
            <AlgoliaIcon className="search-powered-icon" />
          </span>
        </form>

        <div className="header-right">
          {me ? (
            <>
              <Link href="/new" className="btn btn-outline">Create Post</Link>
              <LogoutButton />
              {me.avatarUrl ? (
                <img className="avatar" src={me.avatarUrl} alt={me.name} width={32} height={32} />
              ) : (
                <span className="avatar avatar-letter">{me.name[0].toUpperCase()}</span>
              )}
            </>
          ) : (
            <>
              <Link href="/login" className="btn">Log in</Link>
              <Link href="/login" className="btn btn-outline">Create account</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}