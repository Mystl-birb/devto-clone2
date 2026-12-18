'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

const MORE_ICON = (
  <svg className="crayons-icon pointer-events-none" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    <path fillRule="evenodd" clipRule="evenodd" d="M8.25 12a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zm5.25 0a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zm3.75 1.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
  </svg>
);

// A comment's "..." menu (Forem: comments/_comment_header.html.erb + commentsPage.js).
// Everyone: Copy link, Report abuse. Your own comment: + Edit, Delete (Forem adds those with JS).
type Props = {
  id: string; // the comment's id: links the button to its menu (aria-controls)
  url: string; // "/user/post#comment-xyz": what Copy link copies
  path: string; // "/user/comment/xyz": the Edit and Delete pages live under it
  authorName: string; // for the screen-reader labels
  mine: boolean; // your own comment?
};

export function CommentMenu({ id, url, path, authorName, mine }: Props) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // close on a click outside, or Escape (which puts the focus back on "...", like Forem's dropdowns)
  useEffect(() => {
    if (!open) return;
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

  // Copy link: copy the full address instead of following the link
  async function copyLink(e: React.MouseEvent) {
    e.preventDefault();
    await navigator.clipboard.writeText(new URL(url, window.location.origin).href);
    setOpen(false);
  }

  return (
    <div className="comment__dropdown" ref={boxRef}>
      <button
        ref={buttonRef}
        type="button"
        id={`comment-dropdown-trigger-${id}`}
        aria-controls={`comment-dropdown-${id}`}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label="Toggle dropdown menu"
        className="comment__dropdown-trigger crayons-btn crayons-btn--s crayons-btn--ghost crayons-btn--icon"
        onClick={() => setOpen(!open)}
      >
        {MORE_ICON}
      </button>
      {open && (
        <div id={`comment-dropdown-${id}`} className="crayons-dropdown">
          <ul className="comment-dropdown-list">
            <li>
              <a href={url} onClick={copyLink} className="crayons-link crayons-link--block" aria-label={`Copy link to ${authorName}'s comment`}>
                Copy link
              </a>
            </li>
            {/* placeholder: the report page isn't built */}
            <li>
              <a className="crayons-link crayons-link--block" aria-label={`Report ${authorName}'s comment as abusive or violating our code of conduct and/or terms and conditions`}>
                Report abuse
              </a>
            </li>
            {mine && (
              <>
                <li>
                  <Link href={`${path}/edit`} className="crayons-link crayons-link--block" aria-label="Edit this comment">
                    Edit
                  </Link>
                </li>
                <li>
                  <Link href={`${path}/delete_confirm`} className="crayons-link crayons-link--block" aria-label="Delete this comment">
                    Delete
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}