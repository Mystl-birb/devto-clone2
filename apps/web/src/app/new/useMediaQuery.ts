import { useSyncExternalStore } from 'react';

// true while the screen matches a CSS media query, e.g. useMediaQuery('(max-width: 767px)').
// Re-renders the component when that changes (rotate the phone, resize the window).
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    // subscribe: tell React when the answer changes
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange); // unsubscribe
    },
    () => window.matchMedia(query).matches, // the answer in the browser
    () => false, // the answer on the server (no screen there)
  );
}

// Mac keyboards say CMD where Windows/Linux say CTRL. It never changes, so nothing to subscribe to.
export function useIsMac() {
  return useSyncExternalStore(
    () => () => {},
    () => /Mac|iPhone|iPad/.test(navigator.platform),
    () => false,
  );
}