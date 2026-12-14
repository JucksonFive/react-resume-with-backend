import '@testing-library/jest-dom/vitest';

import {fireEvent, render, screen, within} from '@testing-library/react';
import {expect, it} from 'vitest';

import Expertise from './index';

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

it('keeps the active scene in sync across the card and keyboard-operated gallery', () => {
  render(<Expertise />);
  fireEvent.click(screen.getByRole('button', {name: 'Show Silent Back Alley'}));
  expect(screen.getByRole('img', {name: /courtyard/})).toBeVisible();
  fireEvent.click(screen.getByRole('button', {name: 'Enlarge KALMA screenshot'}));
  const dialog = within(screen.getByRole('dialog', {name: 'KALMA gallery'}));
  expect(dialog.getByText('Silent Back Alley')).toBeVisible();
  fireEvent.keyDown(document, {key: 'ArrowRight'});
  expect(dialog.getByText('Frozen Main Street')).toBeVisible();
  fireEvent.keyDown(document, {key: 'ArrowLeft'});
  expect(dialog.getByText('Silent Back Alley')).toBeVisible();
  fireEvent.keyDown(document, {key: 'Escape'});
  expect(
    within(screen.getByRole('region', {name: 'KALMA'})).getByRole('button', {name: 'Show Silent Back Alley'}),
  ).toHaveAttribute('aria-pressed', 'true');
});
