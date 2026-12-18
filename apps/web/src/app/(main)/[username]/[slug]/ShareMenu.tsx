'use client';

import { useEffect, useRef, useState } from 'react';

// dev.to's "..." share menu next to the reactions (Forem: articles/_actions + articlePage.jsx + dropdownUtils.js)

const MORE_ICON = (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" aria-hidden="true">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M7 12a2 2 0 11-4 0 2 2 0 014 0zm7 0a2 2 0 11-4 0 2 2 0 014 0zm5 2a2 2 0 100-4 2 2 0 000 4z"
    />
  </svg>
);
const COPY_ICON = (
  <svg className="article-share-copy-icon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M7 6V3a1 1 0 011-1h12a1 1 0 011 1v14a1 1 0 01-1 1h-3v3c0 .552-.45 1-1.007 1H4.007A1 1 0 013 21l.003-14c0-.552.45-1 1.007-1H7zm2 0h8v10h2V4H9v2zm-2 5v2h6v-2H7zm0 4v2h6v-2H7z" />
  </svg>
);

// Forem's INTERACTIVE_ELEMENTS_QUERY: clicking one of these outside the menu keeps its own focus
const INTERACTIVE = 'button, [href], input:not([type="hidden"]), select, textarea, [tabindex="0"]';

// Forem's runtime.js: the "Share to X/LinkedIn/..." links are .Desktop-only (Windows, macOS, Linux).
// Phones get "Share Post via..." instead (the phone's own share sheet).
function isDesktopOS() {
  const platform = navigator.platform;
  if (['Macintosh', 'MacIntel', 'MacPPC', 'Mac68K', 'Win32', 'Win64', 'Windows', 'WinCE'].includes(platform)) return true;
  if (['iPhone', 'iPad', 'iPod'].includes(platform) || /Android/i.test(navigator.userAgent)) return false;
  return /Linux/i.test(platform);
}

type Props = { path: string; title: string; authorName: string; description: string };

export function ShareMenu({ path, title, authorName, description }: Props) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false); // shows "Copied to Clipboard"
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLButtonElement>(null);

  function close() {
    setOpen(false);
    setCopied(false); // Forem's onClose: hide the "Copied" notice again
  }

  // While open: focus the first item, and listen for Escape / Tab / clicks outside (Forem's initializeDropdown)
  useEffect(() => {
    if (!open) return;
    copyRef.current?.focus();

    function onKeyUp(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        close();
        buttonRef.current?.focus(); // back to the "..." button
      } else if (e.key === 'Tab' && !menuRef.current?.contains(document.activeElement)) {
        close(); // Tab moved the focus out of the menu
      }
    }
    function onClick(e: MouseEvent) {
      const target = e.target as Element;
      if (buttonRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      close();
      if (!target.matches(INTERACTIVE)) buttonRef.current?.focus();
    }

    document.addEventListener('keyup', onKeyUp);
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('click', onClick);
    };
  }, [open]);

  // The menu only exists while open, and it is never open on the server, so `window` is safe here
  const url = open ? window.location.origin + path : '';
  const e = encodeURIComponent;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      // no clipboard access (old browser / not https): dev.to shows nothing either
    }
  }

  return (
    <div className="article-more">
      <button
        ref={buttonRef}
        id="article-show-more-button"
        aria-label="Share post options"
        aria-controls="article-show-more-dropdown"
        aria-haspopup="true"
        aria-expanded={open}
        className="article-more-btn"
        onClick={() => (open ? close() : setOpen(true))}
      >
        {MORE_ICON}
      </button>

      {open && (
        <div ref={menuRef} id="article-show-more-dropdown" className="article-share-dropdown">
          <div>
            <button ref={copyRef} className="article-share-link article-share-copy" onClick={copyLink}>
              <span>Copy link</span>
              {COPY_ICON}
            </button>
            {/* aria-live: screen readers announce it when it appears. `hidden` hides it until then */}
            <div aria-live="polite" className="article-share-copied" hidden={!copied}>
              Copied to Clipboard
            </div>
          </div>

          {isDesktopOS() && (
            <div>
              {[
                ['Share to X', `https://twitter.com/intent/tweet?text=${e(`"${title}" by ${authorName} #DEVCommunity ${url}`)}`],
                ['Share to LinkedIn', `https://www.linkedin.com/shareArticle?mini=true&url=${e(url)}&title=${e(title)}&summary=${e(description)}&source=${e('DEV Community')}`],
                ['Share to Facebook', `https://www.facebook.com/sharer.php?u=${e(url)}`],
                ['Share to Mastodon', `https://s2f.kytta.dev/?text=${e(url)}`],
              ].map(([label, href]) => (
                // new tab, so close the menu (Forem: "close the dropdown on link select")
                <a key={label} target="_blank" rel="noopener" className="article-share-link" href={href} onClick={close}>
                  {label}
                </a>
              ))}
            </div>
          )}

          {/* the browser's own share sheet, only where it exists (phones, some desktops) */}
          {'share' in navigator && (
            <a
              href="#"
              className="article-share-link"
              onClick={(event) => {
                event.preventDefault(); // don't jump to the top of the page
                navigator.share({ title, text: description, url }).catch(() => {}); // cancelled = fine
              }}
            >
              Share Post via...
            </a>
          )}

          {/* placeholder: no report page yet */}
          <a className="article-share-link">Report Abuse</a>
        </div>
      )}
    </div>
  );
}
