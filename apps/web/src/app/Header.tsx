import Link from 'next/link';

export function Header() {
  return (
    <header className="header">
      <div className="header-inner">
        <Link href="/" className="logo">DEV</Link>
        <input className="search" placeholder="Search..." />
        <div className="header-right">
          <Link href="/login" className="btn">Log in</Link>
          <Link href="/login" className="btn btn-outline">Create account</Link>
        </div>
      </div>
    </header>
  );
}