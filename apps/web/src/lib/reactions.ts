import type { ReactionCategory } from '@devto/contract';

// The 5 reactions, in dev.to's order: name = tooltip / alt text (dev.to's words), icon = file in public/reactions/.
// A plain file (no 'use client'), so server AND client components can both import it.
export const REACTIONS: { category: ReactionCategory; name: string; icon: string }[] = [
  { category: 'like', name: 'Like', icon: '/reactions/sparkle-heart.svg' },
  { category: 'unicorn', name: 'Unicorn', icon: '/reactions/multi-unicorn.svg' },
  { category: 'exploding_head', name: 'Exploding Head', icon: '/reactions/exploding-head.svg' },
  { category: 'raised_hands', name: 'Raised Hands', icon: '/reactions/raised-hands.svg' },
  { category: 'fire', name: 'Fire', icon: '/reactions/fire.svg' },
];