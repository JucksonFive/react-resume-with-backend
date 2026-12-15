import {cleanup, fireEvent, render, waitFor} from '@testing-library/react';
import {afterEach, expect, it, vi} from 'vitest';

import ForestLoop from './ForestLoop';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('keeps the original image visible until playback starts and pauses when off screen', () => {
  const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
  const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);
  const props = {onBlocked: vi.fn(), onFailure: vi.fn()};
  const {container, rerender} = render(<ForestLoop src="/images/hero-forest.mp4" {...props} playing={false} />);
  expect(play).not.toHaveBeenCalled();
  const video = container.querySelector('video');
  if (!video) throw new Error('Missing hero video');
  expect(video).toHaveAttribute('preload', 'none');
  expect(video).toHaveAttribute('inert');
  expect(video).toHaveClass('forest-loop', 'pointer-events-none');
  expect(video.controls).toBe(false);
  expect(video.playsInline).toBe(true);
  expect(video.muted).toBe(true);
  expect(video).toHaveClass('opacity-0');
  rerender(<ForestLoop src="/images/hero-forest.mp4" {...props} playing />);
  expect(play).toHaveBeenCalledOnce();
  fireEvent.playing(video);
  expect(video).not.toHaveClass('opacity-0');
  expect(video.controls).toBe(false);
  rerender(<ForestLoop src="/images/hero-forest.mp4" {...props} playing={false} />);
  expect(pause).toHaveBeenCalledOnce();
});

it.each(['NotAllowedError', 'NotSupportedError'])('handles %s without losing the poster', async name => {
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockRejectedValue(new DOMException('Playback failed', name));
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);
  const onBlocked = vi.fn();
  const onFailure = vi.fn();
  render(<ForestLoop src="/images/hero-forest.mp4" playing onBlocked={onBlocked} onFailure={onFailure} />);
  await waitFor(() => expect(name === 'NotAllowedError' ? onBlocked : onFailure).toHaveBeenCalledWith(true));
});
