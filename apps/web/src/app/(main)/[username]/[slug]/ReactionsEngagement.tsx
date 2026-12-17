'use client';

import { REACTIONS, cls, useReactions } from './useReactions';

// The row under the author: "💖 46  🦄 10  🤯 10  🙌 14  🔥 11" (dev.to's .multiple_reactions_engagement).
// Each one is a real button: clicking it reacts, exactly like the drawer.
export function ReactionsEngagement({ postId, loggedIn }: { postId: string; loggedIn: boolean }) {
  const { counts, mine, react, popped, busy } = useReactions(postId, loggedIn);

  return (
    <div className="multiple_reactions_engagement">
      {REACTIONS.map((r) => {
        const count = counts?.[r.category] ?? 0;
        const on = mine.includes(r.category);
        return (
          <button
            key={r.category}
            type="button"
            aria-label={r.name}
            aria-pressed={on}
            disabled={busy(r.category)}
            className={cls(
              'crayons-reaction',
              `crayons-reaction--${r.category}`, // like -> red hover, unicorn -> green hover
              count === 0 && 'hidden', // dev.to only shows kinds someone used (all hidden until loaded)
              on && 'user-activated',
              on && popped.includes(r.category) && 'user-animated',
            )}
            onClick={() => react(r.category)}
          >
            <span className="crayons-reaction__icon crayons-reaction__icon--inactive">
              <img src={r.icon} width={24} height={24} alt="" aria-hidden="true" />
            </span>
            <span className="crayons-reaction__icon crayons-reaction__icon--active">
              <img src={r.icon} width={24} height={24} alt="" aria-hidden="true" />
            </span>
            <span className="crayons-reaction__count">{count}</span>
          </button>
        );
      })}
    </div>
  );
}