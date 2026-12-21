'use client';

import { useEffect, useState } from 'react';

const SECTIONS = [
  { id: 'section-overview', label: 'Overview' },
  { id: 'section-stats', label: 'Statistics' },
  { id: 'section-edit', label: 'Edit Post' },
  { id: 'section-pin', label: 'Pin to Profile' },
  { id: 'section-discussion', label: 'Discussion Lock' },
  { id: 'section-delete', label: 'Delete Post' },
  { id: 'section-tips', label: 'Tips' },
];

export function ManageSidebar() {
  const [active, setActive] = useState('section-overview');

  // while scrolling, highlight the last section whose top has passed 100px from the top of the window
  useEffect(() => {
    function onScroll() {
      const passed = SECTIONS.filter(({ id }) => {
        const card = document.getElementById(id); // null for Statistics on a draft
        return card && card.getBoundingClientRect().top <= 100;
      });
      setActive(passed.at(-1)?.id ?? 'section-overview'); // .at(-1) = the last one, like passed[-1] in Python
    }
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll); // leaving the page: stop listening
  }, []);

  function goTo(e: React.MouseEvent, id: string) {
    e.preventDefault(); // glide there instead of jumping
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <aside className="crayons-card manage-sidebar">
      <nav>
        <h3>Sections</h3>
        <ul>
          {SECTIONS.map(({ id, label }) => (
            <li key={id}>
              <a href={`#${id}`} aria-current={active === id ? 'true' : undefined} onClick={(e) => goTo(e, id)}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}