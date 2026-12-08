import {useSyncExternalStore} from 'react';

interface WindowSize {
  width: number;
  height: number;
}

const subscribeToResize = (onResize: () => void): (() => void) => {
  window.addEventListener('resize', onResize);
  return () => window.removeEventListener('resize', onResize);
};

const getWidth = (): number => window.innerWidth;
const getHeight = (): number => window.innerHeight;
// The server has no window; report 0 until the client hydrates.
const getServerSize = (): number => 0;

/**
 * Tracks the browser viewport size.
 *
 * @returns The current inner width and height, or 0 × 0 during server rendering.
 */
const useWindow = (): WindowSize => {
  const width = useSyncExternalStore(subscribeToResize, getWidth, getServerSize);
  const height = useSyncExternalStore(subscribeToResize, getHeight, getServerSize);

  return {width, height};
};

export default useWindow;
