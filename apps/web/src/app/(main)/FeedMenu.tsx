'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { FeedIcon } from './feedIcons';

// The "..." menu next to the logged-in tabs (Forem: #feed-dropdown-menu), word for word.
const ITEMS = [
  { href: '/top/week', label: 'Top this week' },
  { href: '/top/month', label: 'Top this month' },
  { href: '/top/year', label: 'Top this year' },
  { href: '/top/infinity', label: 'Top of all time' },
  null, // = the <hr> line
  { href: '/following/latest', label: 'Latest (Following only)' },
  { href: '/latest_less_filtered', label: 'Latest (Less filtered)' },
];

// current = the URL of the page we're on, so its item can be marked
export function FeedMenu({ current }: { current: string }) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  // Close it when you click anywhere else or press Escape (like dev.to's dropdowns)
  useEffect(() => {
    if (!open) return;
    function onClick(e: MouseEvent) {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="feed-menu" ref={boxRef}>
      <button
        type="button"
        className="feed-menu-btn"
        aria-label="Toggle dropdown menu"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls="feed-dropdown-menu"
        onClick={() => setOpen(!open)}
      >
        <FeedIcon name="overflow" size={32} />
      </button>
      {open && (
        <ul id="feed-dropdown-menu" className="feed-dropdown">
          {ITEMS.map((item, i) =>
            item === null ? (
              <hr key={i} />
            ) : (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={item.href === current ? 'feed-dropdown-item feed-dropdown-current' : 'feed-dropdown-item'}
                  aria-current={item.href === current ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              </li>
            ),
          )}
        </ul>
      )}
    </div>
  );
}