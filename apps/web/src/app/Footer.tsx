'use client';

// dev.to's site footer (Forem: layouts/_footer.html.erb), word for word, pulled from dev.to on 2026-12-18.
// Every link is a placeholder: it looks and hovers like dev.to's, but clicking it goes nowhere.

const NAV = [
  'Home',
  'DEV Challenges',
  'DEV++',
  'Videos',
  'DEV Help',
  'Advertise on DEV',
  'Organization Accounts',
  'Organization Showcase',
  'About',
  'Contact',
  'DEV Shop',
  'MLH',
];
const LEGAL = ['Code of Conduct', 'Privacy Policy', 'Terms of Use'];

// href="#" keeps the link look (pointer cursor, keyboard focus); preventDefault stops the jump to the top
const stay = (e: React.MouseEvent) => e.preventDefault();

function NavList({ items }: { items: string[] }) {
  return (
    <ul className="footer__nav-links">
      {items.map((label) => (
        <li key={label} className="footer__nav-link">
          <a href="#" onClick={stay}>
            {label}
          </a>
          {/* the small round dot between links (hidden after the last one) */}
          <span className="dot" />
        </li>
      ))}
    </ul>
  );
}

export function Footer() {
  return (
    <footer id="footer" className="crayons-footer">
      <div className="crayons-footer__container">
        <p className="crayons-footer__description">
          <a href="#" onClick={stay} className="c-link c-link--branded footer-brand" aria-label="DEV Community Home">
            DEV Community
          </a>{' '}
          — A space to discuss and keep up software development and manage your software career
        </p>
        <NavList items={NAV} />
        <NavList items={LEGAL} />
        <div className="footer-credits">
          <p>
            Built on{' '}
            <a href="#" onClick={stay} className="c-link c-link--branded">
              Forem
            </a>{' '}
            — the{' '}
            <a href="#" onClick={stay} className="c-link c-link--branded">
              open source
            </a>{' '}
            software that powers{' '}
            <a href="#" onClick={stay} className="c-link c-link--branded">
              DEV
            </a>{' '}
            and other inclusive communities.
          </p>
          <p>
            Made with love and{' '}
            <a href="#" onClick={stay} className="c-link c-link--branded">
              Ruby on Rails
            </a>
            . DEV Community <span title="copyright">©</span> 2016 - 2026.
          </p>
        </div>
      </div>
    </footer>
  );
}
