'use client';

import { useEffect, useRef, useState } from 'react';
import type { CommentSort } from '@devto/contract';

// Forem expand.svg (no class, no fill) and checkmark.svg (crayons-icon)
const EXPAND_ICON = (
  <svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M12 18l-4-3.771 1-.943 3 2.829 3-2.829 1 .943L12 18zm0-10.115l-3 2.829-1-.943L12 6l4 3.771-1 .942-3-2.828z" />
  </svg>
);
const CHECKMARK_ICON = (
  <svg className="crayons-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M10 15.172l9.192-9.193 1.415 1.414L10 18l-6.364-6.364 1.414-1.414 4.95 4.95z" />
  </svg>
);

// Forem config/locales/views/articles/en.yml (comments.sort.*), word for word
export const SORT_OPTIONS: { value: CommentSort; title: string; description: string }[] = [
  { value: 'top', title: 'Top', description: 'Most upvoted and relevant comments will be first' },
  { value: 'latest', title: 'Latest', description: 'Most recent comments will be first' },
  { value: 'oldest', title: 'Oldest', description: 'The oldest comments will be first' },
];

// The arrow next to "Top comments (N)" + its "Sort discussion:" menu (Forem _full_comment_area + _sort_option).
// Logged in only. Each option is a plain link that reloads the page with ?comments_sort=..., like Forem.
export function CommentsSort({ sort, postUrl }: { sort: CommentSort; postUrl: string }) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLElement>(null);

  // Forem dropdownUtils: focus the first link on open; click outside closes; Escape closes + focus back on the arrow
  useEffect(() => {
    if (!open) return;
    menuRef.current?.querySelector('a')?.focus();
    function onClick(e: MouseEvent) {
      const target = e.target as Node;
      if (!menuRef.current?.contains(target) && !buttonRef.current?.contains(target)) setOpen(false);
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

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        id="toggle-comments-sort-dropdown"
        className="c-btn c-btn--ghost comments-sort-btn"
        aria-controls="comments-sort-dropdown-container"
        aria-expanded={open}
        aria-haspopup="true"
        aria-label="Sort comments"
        onClick={() => setOpen(!open)}
      >
        {EXPAND_ICON}
      </button>
      {open && (
        <nav ref={menuRef} id="comments-sort-dropdown-container" className="crayons-dropdown" aria-labelledby="comments-sort-title">
          <h3 id="comments-sort-title">Sort discussion: </h3>
          <ul className="comments-sort-dropdown__list">
            {SORT_OPTIONS.map((option) => {
              const selected = option.value === sort;
              return (
                <li key={option.value} className="comment-sort-option">
                  {/* the #anchor brings you back to this button after the reload */}
                  <a
                    href={`${postUrl}?comments_sort=${option.value}#toggle-comments-sort-dropdown`}
                    className="comment-sort-option__header crayons-link--block"
                    aria-describedby={`${option.value}-description-text`}
                    aria-current={selected ? 'page' : undefined}
                  >
                    <div>
                      {selected && CHECKMARK_ICON} {option.title}
                    </div>
                    <div id={`${option.value}-description-text`} className="crayons-field__description">
                      {option.description}
                    </div>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </>
  );
}