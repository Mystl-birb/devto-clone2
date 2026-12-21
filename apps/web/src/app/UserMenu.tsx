'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

// The avatar menu in the header (Forem layouts/_top_bar.html.erb + _nav_menu.html.erb, topNavigation/utilities.js).
// The dropdown is always in the page: the "showing" class fades it in (CSS), like dev.to.
type Props = { name: string; username: string; avatarUrl: string | null };

// pages that aren't built yet: clicking does nothing
const stay = (e: React.MouseEvent) => e.preventDefault();

export function UserMenu({ name, username, avatarUrl }: Props) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  // Forem: focus the first item on open; click outside closes; Escape closes + focus back on the avatar
  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => firstLinkRef.current?.focus()); // next frame: once the menu is visible
    function onClick(e: MouseEvent) {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    }
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // Tab past "Sign Out": the focus left the menu, so close it (Forem: #last-nav-link blur + a 10ms wait).
  // Switching browser tabs also blurs the link, but then the whole page has lost focus: keep the menu open.
  function onBlur() {
    setTimeout(() => {
      if (!document.hasFocus()) return; // another tab/window: not a real "focus left the menu"
      if (!boxRef.current?.contains(document.activeElement)) setOpen(false);
    }, 10);
  }

  return (
    <div ref={boxRef} id="crayons-header__menu" className={`crayons-header__menu${open ? ' showing' : ''}`} onBlur={onBlur}>
      <button
        ref={buttonRef}
        type="button"
        id="member-menu-button"
        className="member-menu-btn"
        aria-label="Navigation menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span className="crayons-avatar">
          {avatarUrl && <img className="crayons-avatar__image" src={avatarUrl} alt="" />}
        </span>
      </button>

      {/* Forem: a click on any item closes the menu */}
      <div className="crayons-header__menu__dropdown" onClick={() => setOpen(false)}>
        <ul id="crayons-header__menu__dropdown__list">
          <li className="member-menu-divider member-menu-profile">
            {/* the profile page isn't built yet */}
            <a ref={firstLinkRef} href={`/${username}`} onClick={stay} id="first-nav-link" className="member-menu-link member-menu-link--profile">
              <div>
                <span className="member-menu-name">{name}</span>
                <small className="member-menu-username">@{username}</small>
              </div>
            </a>
          </li>
          <li>
            <Link href="/dashboard" className="member-menu-link">Dashboard</Link>
          </li>
          <li>
            <a href="#" onClick={stay} className="member-menu-link">Agent Sessions</a>
          </li>
          <li>
            <Link href="/new" className="member-menu-link">Create Post</Link>
          </li>
          <li>
            <Link href="/readinglist" className="member-menu-link">Reading list</Link>
          </li>
          <li className="member-menu-divider">
            <a href="#" onClick={stay} id="second-last-nav-link" className="member-menu-link">Settings</a>
          </li>
          <li className="member-menu-signout">
            <Link href="/signout_confirm" id="last-nav-link" className="member-menu-link">Sign Out</Link>
          </li>
        </ul>
      </div>
    </div>
  );
}