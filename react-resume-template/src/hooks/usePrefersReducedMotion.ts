import {useSyncExternalStore} from 'react';

const motionQuery = (): MediaQueryList => window.matchMedia('(prefers-reduced-motion: reduce)');
const prefersReducedMotion = (): boolean => motionQuery().matches;
const subscribeToMotion = (notify: () => void): (() => void) => {
  const query = motionQuery();
  query.addEventListener('change', notify);
  return () => query.removeEventListener('change', notify);
};

// Keep both video sources out of the server HTML until the browser reports a preference.
const usePrefersReducedMotion = (): boolean =>
  useSyncExternalStore(subscribeToMotion, prefersReducedMotion, () => true);

export default usePrefersReducedMotion;
