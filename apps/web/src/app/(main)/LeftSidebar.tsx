import Link from 'next/link';

// Copy the real list from dev.to's left sidebar (text + order).
const links = [
  { label: 'Home', href: '/' },
  { label: 'Reading List', href: '/readinglist' },
  { label: 'Tags', href: '/tags' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

export function LeftSidebar() {
  return (
    <nav className="left-sidebar">
      <ul>
        {links.map((l) => (
          <li key={l.label}>
            <Link href={l.href} className="sidebar-link">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}