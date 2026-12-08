import '@testing-library/jest-dom/vitest';

import {render, screen, within} from '@testing-library/react';
import {expect, it, vi} from 'vitest';

import Expertise from './index';

vi.mock('./Skills', () => ({default: () => null}));

it('presents the current game with its screenshot and studio link', () => {
  render(<Expertise />);
  const project = within(screen.getByRole('region', {name: 'KALMA'}));
  expect(project.getByText('Currently building')).toBeVisible();
  expect(project.getByText('Perttula Game Studio')).toBeVisible();
  expect(project.getByText(/snowbound northern town/)).toBeVisible();
  expect(project.getByText('Unreal Engine · Game Development')).toBeVisible();
  expect(project.getByRole('img', {name: /street at night in KALMA/})).toHaveAttribute('loading', 'lazy');
  expect(project.getByRole('link', {name: 'Visit the studio'})).toHaveAttribute(
    'href',
    'https://perttulagamestudio.com',
  );
});
