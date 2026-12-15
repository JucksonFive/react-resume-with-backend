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
  const {container, rerender} = render(<ForestLoop {...props} playing={false} />);
  expect(play).not.toHaveBeenCalled();
  const video = container.querySelector('video');
  if (!video) throw new Error('Missing hero video');
  expect(video).toHaveAttribute('preload', 'none');
  expect(video).toHaveClass('opacity-0');
  rerender(<ForestLoop {...props} playing />);
  expect(play).toHaveBeenCalledOnce();
  fireEvent.playing(video);
  expect(video).not.toHaveClass('opacity-0');
  rerender(<ForestLoop {...props} playing={false} />);
  expect(pause).toHaveBeenCalledOnce();
});

it.each(['NotAllowedError', 'NotSupportedError'])('handles %s without losing the poster', async name => {
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockRejectedValue(new DOMException('Playback failed', name));
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);
  const onBlocked = vi.fn();
  const onFailure = vi.fn();
  render(<ForestLoop playing onBlocked={onBlocked} onFailure={onFailure} />);
  await waitFor(() => expect(name === 'NotAllowedError' ? onBlocked : onFailure).toHaveBeenCalledWith(true));
});
