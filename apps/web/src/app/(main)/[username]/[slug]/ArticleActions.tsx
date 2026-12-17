'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ReactionCategory, Reactions } from '@devto/contract';
import { browserApi } from '../../../../lib/browserApi';

// The 5 reactions in the drawer, in dev.to's order. name = tooltip + aria-label (dev.to's words)
const DRAWER: { category: ReactionCategory; name: string; icon: string }[] = [
  { category: 'like', name: 'Like', icon: '/reactions/sparkle-heart.svg' },
  { category: 'unicorn', name: 'Unicorn', icon: '/reactions/multi-unicorn.svg' },
  { category: 'exploding_head', name: 'Exploding Head', icon: '/reactions/exploding-head.svg' },
  { category: 'raised_hands', name: 'Raised Hands', icon: '/reactions/raised-hands.svg' },
  { category: 'fire', name: 'Fire', icon: '/reactions/fire.svg' },
];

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
const MORE_ICON = (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" aria-hidden="true">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M7 12a2 2 0 11-4 0 2 2 0 014 0zm7 0a2 2 0 11-4 0 2 2 0 014 0zm5 2a2 2 0 100-4 2 2 0 000 4z"
    />
  </svg>
);

// While the numbers load, dev.to shows a faint grey square where each number goes
const SKELETON = <span className="reaction-skeleton" />;

// Clicking flips ONE category: add it (+1) if it isn't yours yet, otherwise remove it (-1)
function flip(data: Reactions, category: ReactionCategory): Reactions {
  const had = data.mine.includes(category);
  return {
    counts: { ...data.counts, [category]: (data.counts[category] ?? 0) + (had ? -1 : 1) },
    mine: had ? data.mine.filter((c) => c !== category) : [...data.mine, category],
  };
}

export function ArticleActions({
  postId,
  commentsCount,
  loggedIn,
}: {
  postId: string;
  commentsCount: number;
  loggedIn: boolean;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const queryKey = ['reactions', postId];

  // Like dev.to, the numbers are loaded by the browser after the page shows (GET /api/reactions?postId=...)
  const { data } = useQuery({
    queryKey,
    queryFn: async () => {
      const res = await browserApi.reactions.get({ query: { postId } });
      if (res.status !== 200) throw new Error('Could not load reactions');
      return res.body;
    },
  });

  const toggle = useMutation({
    mutationFn: async (category: ReactionCategory) => {
      const res = await browserApi.reactions.toggle({ body: { postId, category } });
      if (res.status !== 200) throw new Error('Could not save your reaction');
      return res.body;
    },
    // "optimistic update": change the screen NOW, before the server answers
    onMutate: async (category) => {
      await queryClient.cancelQueries({ queryKey }); // a reload still on its way would overwrite our change
      const before = queryClient.getQueryData<Reactions>(queryKey);
      if (before) queryClient.setQueryData<Reactions>(queryKey, flip(before, category));
      return { before }; // handed to onError as `context`
    },
    // the server said no: put the old numbers back (dev.to flips the button back too)
    onError: (_error, _category, context) => {
      if (context?.before) queryClient.setQueryData(queryKey, context.before);
    },
    // worked or not: reload the real numbers, and the feed's reaction counts
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });

  // reactions you just clicked ON get dev.to's "pop" animation (not the ones already there on page load)
  const [popped, setPopped] = useState<ReactionCategory[]>([]);

  function react(category: ReactionCategory) {
    // dev.to opens a "Log in to continue" popup here; we don't have that popup, so we go to the login page
    if (!loggedIn) {
      router.push('/login');
      return;
    }
    const adding = !data?.mine.includes(category);
    setPopped((p) => (adding ? [...p, category] : p.filter((c) => c !== category)));
    toggle.mutate(category);
  }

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
  const counts = data?.counts;
  const mine = data?.mine ?? [];
  const show = (n: number | undefined) => (counts ? (n ?? 0) : SKELETON); // skeleton until loaded
  const total = DRAWER.reduce((sum, r) => sum + (counts?.[r.category] ?? 0), 0); // saves are not reactions
  const reacted = DRAWER.some((r) => mine.includes(r.category)); // any of the 5 -> the heart turns red
  const saved = mine.includes('readinglist');
  const busy = (category: ReactionCategory) => toggle.isPending && toggle.variables === category; // dev.to disables it meanwhile

  // "a b c" from the parts that are switched on, e.g. cls('x', true && 'y', false && 'z') -> "x y"
  const cls = (...parts: (string | false)[]) => parts.filter(Boolean).join(' ');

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
              {DRAWER.map((r) => {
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

        {/* jumps down to the comments: the comments lesson adds that section */}
        <button aria-label="Jump to Comments" className="crayons-reaction crayons-reaction--comment crayons-tooltip__activator">
          <span className="crayons-reaction__icon crayons-reaction__icon--borderless crayons-reaction__icon--inactive">
            {COMMENT_ICON}
          </span>
          <span className="crayons-reaction__count">{show(commentsCount)}</span>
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

        {/* "..." share menu: placeholder for now */}
        <div className="article-more">
          <button aria-label="Share post options" className="article-more-btn">
            {MORE_ICON}
          </button>
        </div>
      </div>
    </div>
  );
}