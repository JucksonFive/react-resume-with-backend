import {act, cleanup, fireEvent, render, screen} from '@testing-library/react';
import {afterEach, beforeEach, expect, it, vi} from 'vitest';

import Testimonials from './Testimonials';

vi.mock('../../client', () => ({urlFor: vi.fn()}));

const viewport = vi.hoisted(() => ({nearby: false, visible: false}));
vi.mock('framer-motion', () => ({
  useInView: (_ref: unknown, options?: {margin?: string}) => (options?.margin ? viewport.nearby : viewport.visible),
}));

beforeEach(() => {
  viewport.nearby = false;
  viewport.visible = false;
  vi.stubGlobal('matchMedia', () => ({matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn()}));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it('rotates only on request and stops when the reader chooses a quote', () => {
  vi.useFakeTimers();
  render(<Testimonials />);
  const advance = (): void => {
    act(() => {
      vi.advanceTimersByTime(10000);
    });
  };
  advance();
  expect(screen.getByText('Craig Bruce')).toBeVisible();
  fireEvent.click(screen.getByRole('button', {name: 'Play quotes'}));
  advance();
  expect(screen.getByText('Emo Philips')).toBeVisible();
  fireEvent.click(screen.getByRole('button', {name: 'Quote by Steve Jobs'}));
  advance();
  expect(screen.getByText('Steve Jobs')).toBeVisible();
  expect(screen.getByRole('button', {name: 'Play quotes'})).toBeVisible();
});

it('loads near the viewport, plays only in view and keeps the two controls independent', () => {
  const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
  const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);
  const {container, rerender} = render(<Testimonials />);
  expect(container.querySelector('video')).toBeNull();
  viewport.nearby = true;
  rerender(<Testimonials quoteBackgroundImage={null} />);
  expect(container.querySelector('video')).toHaveAttribute('src', '/images/thoughts-forest.mp4');
  const mist = container.querySelector('.thoughts-mist');
  expect(mist).toHaveStyle({animationPlayState: 'paused'});
  expect(play).not.toHaveBeenCalled();
  viewport.visible = true;
  rerender(<Testimonials />);
  expect(mist).toHaveStyle({animationPlayState: 'running'});
  expect(play).toHaveBeenCalledOnce();
  fireEvent.click(screen.getByRole('button', {name: 'Pause landscape animation'}));
  expect(mist).toHaveStyle({animationPlayState: 'paused'});
  expect(pause).toHaveBeenCalledOnce();
  fireEvent.click(screen.getByRole('button', {name: 'Play quotes'}));
  expect(play).toHaveBeenCalledOnce();
  fireEvent.click(screen.getByRole('button', {name: 'Play landscape animation'}));
  expect(play).toHaveBeenCalledTimes(2);
  expect(screen.getByRole('button', {name: 'Pause quotes'})).toBeVisible();
  viewport.visible = false;
  rerender(<Testimonials quoteBackgroundImage={null} />);
  expect(mist).toHaveStyle({animationPlayState: 'paused'});
  expect(pause).toHaveBeenCalledTimes(2);
});

it('does not request the video with reduced motion enabled', () => {
  viewport.nearby = true;
  viewport.visible = true;
  vi.stubGlobal('matchMedia', () => ({matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn()}));
  const {container} = render(<Testimonials />);
  expect(container.querySelector('video')).toBeNull();
  expect(screen.getByText('Craig Bruce')).toBeVisible();
});

it('falls back to the static background on a media error', () => {
  viewport.nearby = true;
  const {container} = render(<Testimonials />);
  const video = container.querySelector('video');
  if (!video) throw new Error('Expected the landscape video');
  fireEvent.error(video);
  expect(container.querySelector('video')).toBeNull();
  expect(screen.getByRole('region')).toHaveStyle({backgroundImage: 'url("/images/thoughts-background.webp")'});
});
