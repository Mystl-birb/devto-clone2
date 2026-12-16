import Link from 'next/link';
import { getMe } from '../lib/api';
import { LogoutButton } from './LogoutButton';

// async = this server component can wait for data before rendering
export async function Header() {
  const me = await getMe();

  return (
    <header className="header">
      <div className="header-inner">
        <button className="header-menu-btn" type="button" aria-label="Open menu">
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M4 6h16M4 12h16M4 18h16" />
  </svg>
</button>
        <Link href="/" className="logo">
          <img src="/devto-logo.webp" alt="DEV Community" width={50} height={40} />
        </Link>

        {/* the wrapper is the positioning box for the icon and the Algolia text */}
        <form className="search-wrap" action="/search">
          <img className="search-icon" src="/icon-search.svg" alt="" width={24} height={24} />
          <input className="search" name="q" placeholder="Search..." />
          <span className="search-powered">
            Powered by Algolia
            <img src="/icon-algolia.svg" alt="" width={16} height={16} />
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