import Link from 'next/link';

export function Header() {
  return (
    <header className="header">
      <div className="header-inner">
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
          <Link href="/login" className="btn">Log in</Link>
          <Link href="/login" className="btn btn-outline">Create account</Link>
        </div>
      </div>
    </header>
  );
}