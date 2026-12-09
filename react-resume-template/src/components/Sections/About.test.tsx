import '@testing-library/jest-dom/vitest';

import {render, screen, within} from '@testing-library/react';
import {expect, it, vi} from 'vitest';

import {profile} from '../../data/profile';
import About from './About';

// Reduced motion renders Reveal as plain elements, and a stubbed `useInView`
// keeps the terminal idle, so jsdom needs no IntersectionObserver.
vi.mock('framer-motion', async importOriginal => ({
  ...(await importOriginal<typeof import('framer-motion')>()),
  useInView: () => false,
  useReducedMotion: () => true,
}));

vi.mock('../../client', () => ({client: {fetch: vi.fn()}, urlFor: vi.fn()}));

it('introduces the developer beside the heading, with availability as a separate status', () => {
  render(<About initialProfileImage={null} />);
  const section = within(screen.getByRole('region', {name: 'A developer who ships, listens, and iterates.'}));

  const intro = section.getByText(profile.summary);
  expect(intro).toBeVisible();
  expect(intro).not.toHaveTextContent(/freelance/i);
  expect(section.getByText('Available for freelance & consulting')).toBeVisible();
});
