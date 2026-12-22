'use client';

import { useEffect, useRef, useState } from 'react';
import { REACTIONS, cls, useReactions } from './useReactions';
import { ShareMenu } from './ShareMenu';
import { useCommentsCount } from './useComments';


// Forem utilities/smoothScroll.js: glide to an element in `duration` ms, stopping `offset` px above it
function smoothScrollTo(element: HTMLElement, duration: number, offset: number) {
  const target = element.getBoundingClientRect().top + window.scrollY - offset;
  const start = window.scrollY;
  const distance = target - start;
  let startTime: number | null = null;

  // easeInOutQuad: slow start, fast middle, slow end
  function ease(t: number) {
    t /= duration / 2;
    if (t < 1) return (distance / 2) * t * t + start;
    t--;
    return (-distance / 2) * (t * (t - 2) - 1) + start;
  }

  function step(now: number) {
    startTime ??= now; // the first frame sets the start time
    const elapsed = now - startTime;
    if (elapsed < duration) {
      window.scrollTo(0, ease(elapsed));
      requestAnimationFrame(step); // ask for the next frame
    } else {
      window.scrollTo(0, target); // land exactly on it
    }
  }
  requestAnimationFrame(step);
}

// dev.to's icons (copied from its HTML)
const HEART_PLUS_ICON = (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M19 14V17H22V19H18.999L19 22H17L16.999 19H14V17H17V14H19ZM20.243 4.75698C22.505 7.02498 22.583 10.637 20.479 12.992L19.059 11.574C20.39 10.05 20.32 7.65998 18.827 6.16998C17.324 4.67098 14.907 4.60698 13.337 6.01698L12.002 7.21498L10.666 6.01798C9.09103 4.60598 6.67503 4.66798 5.17203 6.17198C3.68203 7.66198 3.60703 10.047 4.98003 11.623L13.412 20.069L12 21.485L3.52003 12.993C1.41603 10.637 1.49503 7.01898 3.75603 4.75698C6.02103 2.49298 9.64403 2.41698 12 4.52898C14.349 2.41998 17.979 2.48998 20.242 4.75698H20.243Z" />
  </svg>
);
const COMMENT_ICON = (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M10 3h4a8 8 0 010 16v3.5c-5-2-12-5-12-11.5a8 8 0 018-8zm2 14h2a6 6 0 000-12h-4a6 6 0 00-6 6c0 3.61 2.462 5.966 8 8.48V17z" />
  </svg>
);
const SAVE_ICON = (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 2h14a1 1 0 011 1v19.143a.5.5 0 01-.766.424L12 18.03l-7.234 4.536A.5.5 0 014 22.143V3a1 1 0 011-1zm13 2H6v15.432l6-3.761 6 3.761V4z" />
  </svg>
);
const SAVE_FILLED_ICON = (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 2h14a1 1 0 011 1v19.143a.5.5 0 01-.766.424L12 18.03l-7.234 4.536A.5.5 0 014 22.143V3a1 1 0 011-1z" />
  </svg>
);
const BOOST_ICON = (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    <path
      transform="translate(24,0) scale(-1,1)"
      d="M6 4H21C21.5523 4 22 4.44772 22 5V12H20V6H6V9L1 5L6 1V4ZM18 20H3C2.44772 20 2 19.5523 2 19V12H4V18H18V15L23 19L18 23V20Z"
    />
  </svg>
);


// While the numbers load, dev.to shows a faint grey square where each number goes
const SKELETON = <span className="reaction-skeleton" />;

export function ArticleActions({
  postId,
  commentsCount,
  loggedIn,
  share,
  moderation
}: {
  postId: string;
  commentsCount: number;
  loggedIn: boolean;
  share: React.ComponentProps<typeof ShareMenu>; // what the share menu needs (path, title, ...)
  moderation?: React.ReactNode; // admins: the shield button (nothing for everyone else)
}) {
  // numbers + react(): shared with the row under the title (see useReactions.ts)
  const { counts, mine, react, popped, busy } = useReactions(postId, loggedIn);
  const comments = useCommentsCount(postId, commentsCount); // goes up when you comment below

  // ---- the drawer: hover opens it, leaving closes it 500ms later (time to move the mouse onto it) ----
  const [open, setOpen] = useState(false);
  const outerRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  function onEnter() {
    clearTimeout(closeTimer.current);
    setOpen(true);
  }
  function onLeave() {
    closeTimer.current = setTimeout(() => setOpen(false), 500);
  }

  // a click anywhere outside closes it (on phones there is no "mouse leaves")
  useEffect(() => {
    if (!open) return;
    function onDocClick(e: MouseEvent) {
      if (!outerRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, [open]);

  useEffect(() => () => clearTimeout(closeTimer.current), []); // leaving the page: cancel a pending close

    // ---- numbers ----
  const show = (n: number | undefined) => (counts ? (n ?? 0) : SKELETON); // skeleton until loaded
  const total = REACTIONS.reduce((sum, r) => sum + (counts?.[r.category] ?? 0), 0); // saves are not reactions
  const reacted = REACTIONS.some((r) => mine.includes(r.category)); // any of the 5 -> the heart turns red
  const saved = mine.includes('readinglist');

  return (
    <div className="crayons-article-actions">
      <div className="crayons-article-actions__inner">
        <div
          ref={outerRef}
          className={cls('reaction-drawer__outer', open && 'open')}
          onMouseEnter={onEnter}
          onMouseLeave={onLeave}
        >
          {/* the heart: clicking it = Like, and it opens the drawer */}
          <button
            id="reaction-drawer-trigger"
            aria-label="reaction-drawer-trigger"
            aria-pressed={reacted}
            className={cls('crayons-reaction', 'crayons-tooltip__activator', reacted && 'user-activated user-animated')}
            onClick={() => {
              react('like');
              setOpen(true);
            }}
          >
            <span
              className="crayons-reaction__icon crayons-reaction__icon--borderless crayons-reaction--like crayons-reaction__icon--inactive"
              style={{ width: 40, height: 40 }} // dev.to sets this size right in its HTML
            >
              {HEART_PLUS_ICON}
            </span>
            <span
              className="crayons-reaction__icon crayons-reaction__icon--borderless crayons-reaction__icon--active"
              style={{ width: 40, height: 40 }} // dev.to sets this size right in its HTML
            >
              <img src="/reactions/heart-plus-active.svg" width={24} height={24} alt="" aria-hidden="true" />
            </span>
            <span className="crayons-reaction__count">{counts ? total : SKELETON}</span>
            <span className="crayons-tooltip__content">Add reaction</span>
          </button>

          <div className="reaction-drawer">
            <div className="reaction-drawer__container">
              {REACTIONS.map((r) => {
                const on = mine.includes(r.category);
                return (
                  <button
                    key={r.category}
                    aria-label={r.name}
                    aria-pressed={on}
                    disabled={busy(r.category)}
                    className={cls(
                      'crayons-reaction',
                      'crayons-tooltip__activator',
                      on && 'user-activated',
                      on && popped.includes(r.category) && 'user-animated',
                    )}
                    onClick={() => react(r.category)}
                  >
                    <span className="crayons-reaction__icon crayons-reaction__icon--inactive">
                      <img src={r.icon} width={32} height={32} alt="" aria-hidden="true" />
                    </span>
                    <span className="crayons-reaction__icon crayons-reaction__icon--active">
                      <img src={r.icon} width={32} height={32} alt="" aria-hidden="true" />
                    </span>
                    <span className="crayons-reaction__count">{show(counts?.[r.category])}</span>
                    <span className="crayons-tooltip__content">{r.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* dev.to: glide to the comments in 320ms, 64px above them so the header doesn't cover them */}
        <button
          type="button"
          aria-label="Jump to Comments"
          className="crayons-reaction crayons-reaction--comment crayons-tooltip__activator"
          onClick={() => {
            const comments = document.getElementById('comments');
            if (comments) smoothScrollTo(comments, 320, 64);
          }}
        >
          <span className="crayons-reaction__icon crayons-reaction__icon--borderless crayons-reaction__icon--inactive">
            {COMMENT_ICON}
          </span>
          <span className="crayons-reaction__count">{show(comments)}</span>
          <span className="crayons-tooltip__content">Jump to Comments</span>
        </button>

        {/* Save = the "readinglist" reaction */}
        <button
          aria-label="Add to reading list"
          aria-pressed={saved}
          disabled={busy('readinglist')}
          className={cls(
            'crayons-reaction',
            'crayons-reaction--readinglist',
            'crayons-tooltip__activator',
            saved && 'user-activated',
            saved && popped.includes('readinglist') && 'user-animated',
          )}
          onClick={() => react('readinglist')}
        >
          <span className="crayons-reaction__icon crayons-reaction__icon--borderless crayons-reaction__icon--inactive">
            {SAVE_ICON}
          </span>
          <span className="crayons-reaction__icon crayons-reaction__icon--borderless crayons-reaction__icon--active">
            {SAVE_FILLED_ICON}
          </span>
          <span className="crayons-reaction__count">{show(counts?.readinglist)}</span>
          <span className="crayons-tooltip__content">Save</span>
        </button>

        {/* placeholder: does nothing */}
        <button aria-label="Boost" className="crayons-reaction crayons-tooltip__activator">
          <span className="crayons-reaction__icon crayons-reaction__icon--borderless crayons-reaction__icon--inactive">
            {BOOST_ICON}
          </span>
          <span className="crayons-tooltip__content">Boost</span>
        </button>

        {/* admins only: dev.to's Moderation shield, between Boost and "..." */}
        {moderation}
        {/* "...": copy link, share to X / LinkedIn / ..., report */}
        <ShareMenu {...share} />
      </div>
    </div>
  );
}