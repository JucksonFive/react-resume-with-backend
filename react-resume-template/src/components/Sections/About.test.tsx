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

it('names the section after its heading and shows the citable introduction', () => {
  render(<About initialProfileImage={null} />);
  const section = within(screen.getByRole('region', {name: 'Curious by nature. Engineer by choice.'}));

  expect(section.getByText('About me')).toBeVisible();
  expect(section.getByText(profile.summary)).toBeVisible();
});
