import Link from 'next/link';
import { ReadingListCount } from './ReadingListCount';
import { mainLinks, otherLinks, popularTags, socialLinks, type SidebarLink } from './sidebarData';

// One menu row: icon + text. A real link if it has an href, otherwise a placeholder.
function SidebarItem({ link }: { link: SidebarLink }) {
  const content = (
    <>
      {link.icon && (
        <span className="sidebar-link-icon">
          {/* alt="" = decorative: the text next to it already says what it is */}
          <img src={link.icon} alt="" width={24} height={24} />
        </span>
      )}
      {link.label}
      {link.href === '/readinglist' && <ReadingListCount />}
    </>
  );

  return link.href ? (
    <Link href={link.href} className="sidebar-link">
      {content}
    </Link>
  ) : (
    <a className="sidebar-link">{content}</a>
  );
}

export function LeftSidebar({ loggedIn, memberCount }: { loggedIn: boolean; memberCount: number }) {
  const visibleLinks = mainLinks.filter((link) => loggedIn || !link.loggedInOnly);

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
            <Link href="/login?state=new-user" className="welcome-cta">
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
              <SidebarItem link={link} />
            </li>
          ))}
        </ul>
      </nav>

      <nav className="left-nav-other" aria-labelledby="other-nav-heading">
        <h2 id="other-nav-heading" className="left-nav-heading">
          Other
        </h2>
        <ul>
          {otherLinks.map((link) => (
            <li key={link.label}>
              <SidebarItem link={link} />
            </li>
          ))}
        </ul>
      </nav>

      <div className="left-social">
        {socialLinks.map((s) => (
          // {' '} = a real space between the icons: dev.to spaces them with the gap between inline boxes
          <span key={s.name}>
            <a className="social-link" aria-label={s.label}>
              <span className={`social-icon social-icon-${s.name}`} />
            </a>{' '}
          </span>
        ))}
      </div>

      <nav className="left-tags">
        <h3 className="left-tags-title">Popular Tags</h3>
        <div className="left-tags-list">
          {popularTags.map((tag) => (
            <Link key={tag} href={`/t/${tag}`} className="sidebar-link">
              #{tag}
            </Link>
          ))}
        </div>
      </nav>

      <footer className="sidebar-footer">
        <p>
          <Link href="/" className="sidebar-footer-brand">
            DEV Community
          </Link>{' '}
          A space to discuss and keep up software development and manage your software career
        </p>
        <p>
          Built on <a>Forem</a> — the <a>open source</a> software that powers <a>DEV</a> and other inclusive
          communities.
        </p>
        <p>
          Made with love and <a>Ruby on Rails</a>. DEV Community <span title="copyright">©</span> 2016 - 2026.
        </p>
      </footer>
    </aside>
  );
}