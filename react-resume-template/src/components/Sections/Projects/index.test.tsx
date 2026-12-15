import {fireEvent, render, screen} from '@testing-library/react';
import {expect, it, vi} from 'vitest';

import type {PortfolioItem} from '../../../data/dataDef';
import Projects from './index';

const fetchMock = vi.hoisted(() => vi.fn<() => Promise<PortfolioItem[]>>());
vi.mock('../../../client', () => ({client: {fetch: fetchMock}}));
vi.mock('framer-motion', async original => ({
  ...(await original<typeof import('framer-motion')>()),
  useReducedMotion: () => true,
}));

const items: PortfolioItem[] = [
  {
    title: 'Game sample',
    modalTitle: 'Game details',
    description: 'Unity, C#',
    modalDescription: 'A game jam entry.',
    category: 'game',
    imgUrl: '/game.webp',
    _updatedAt: '2026-01-02',
  },
  {
    title: 'Web sample',
    modalTitle: 'Web details',
    description: 'React',
    category: 'fullstack',
    imgUrl: '/web.webp',
    _updatedAt: '2026-01-01',
  },
];

it('filters prerendered projects, announces results and opens details', () => {
  render(<Projects initialItems={items} />);
  expect(screen.getByRole('status')).toHaveTextContent('2 projects');
  fireEvent.click(screen.getByRole('button', {name: 'Audio'}));
  expect(screen.getByText(/No projects/)).toBeVisible();
  fireEvent.click(screen.getByRole('button', {name: 'Game'}));
  expect(screen.getByRole('button', {name: 'Game'})).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('status')).toHaveTextContent('1 project');
  expect(screen.queryByText('Web sample')).not.toBeInTheDocument();
  expect(screen.getByText('A game jam entry.')).toBeVisible();
  fireEvent.click(screen.getByRole('button', {name: 'Open details for Game sample'}));
  expect(screen.getByRole('dialog', {name: 'Game details'})).toBeVisible();
  fireEvent.click(screen.getByRole('button', {name: 'Close modal'}));
});

it('offers a retry when Sanity is unavailable', async () => {
  fetchMock.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(items);
  render(<Projects />);
  expect(await screen.findByRole('alert')).toHaveTextContent(/load projects/);
  fireEvent.click(screen.getByRole('button', {name: 'Retry'}));
  expect(await screen.findByRole('button', {name: 'Open details for Web sample'})).toBeVisible();
});
