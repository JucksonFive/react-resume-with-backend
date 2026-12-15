import {act, fireEvent, render, screen} from '@testing-library/react';
import {afterEach, expect, it, vi} from 'vitest';

import Testimonials from './Testimonials';

vi.mock('../../client', () => ({urlFor: vi.fn()}));

afterEach(() => {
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
