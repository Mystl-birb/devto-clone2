import Link from 'next/link';

type NavLink = {
  label: string;
  href: string;
  icon?: string; // ? = optional: some links have no icon
  loggedInOnly?: boolean; // dev.to only shows these to logged-in users
};

// dev.to's left menu, limited to pages we have. Icons are dev.to's SVGs (public/icons).
const links: NavLink[] = [
  { label: 'Home', href: '/', icon: '/icons/home.svg' },
  { label: 'Reading List', href: '/readinglist', loggedInOnly: true },
  { label: 'Tags', href: '/tags', loggedInOnly: true },
  { label: 'About', href: '/about', icon: '/icons/about.svg' },
  { label: 'Contact', href: '/contact', icon: '/icons/contact.svg' },
];

export function LeftSidebar({ loggedIn, memberCount }: { loggedIn: boolean; memberCount: number }) {
  const visibleLinks = links.filter((link) => loggedIn || !link.loggedInOnly);

  return (
    <aside className="left-sidebar">
      {/* only for visitors who aren't logged in, like dev.to */}
      {!loggedIn && (
        <div className="welcome-card">
          <h2 className="welcome-title">
            DEV Community is a community of {memberCount.toLocaleString('en-US')} amazing developers
          </h2>
          <p className="welcome-text">{"We're a place where coders share, stay up-to-date and grow their careers."}</p>
          <div>
            <Link href="/login" className="welcome-cta">
              Create account
            </Link>
            <Link href="/login" className="welcome-login">
              Log in
            </Link>
          </div>
        </div>
      )}

      <nav className="left-nav">
        <ul>
          {visibleLinks.map((link) => (
            <li key={link.label}>
              <Link href={link.href} className="sidebar-link">
                {link.icon && (
                  <span className="sidebar-link-icon">
                    {/* alt="" = decorative: the text next to it already says what it is */}
                    <img src={link.icon} alt="" width={24} height={24} />
                  </span>
                )}
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}