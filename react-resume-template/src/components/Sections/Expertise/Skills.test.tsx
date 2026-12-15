import '@testing-library/jest-dom/vitest';

import {render, screen, within} from '@testing-library/react';
import {describe, expect, it, vi} from 'vitest';

import Skills from './Skills';

// Reduced motion makes Reveal/Stagger render plain elements, so the test
// doesn't depend on IntersectionObserver-driven animation in jsdom.
vi.mock('framer-motion', async importOriginal => ({
  ...(await importOriginal<typeof import('framer-motion')>()),
  useReducedMotion: () => true,
}));

const PROFESSIONAL = {
  Frontend: ['TypeScript', 'React', 'Vite', 'Tailwind CSS'],
  Backend: ['Java', 'Spring Boot', 'Python', 'Node.js'],
  'Cloud & DevOps': ['AWS', 'GitHub Actions', 'CI/CD', 'OIDC / IAM', 'Datadog'],
  'Testing & Quality': ['Playwright', 'Vitest', 'Jest'],
  'AI & Automation': ['LLM APIs', 'LangChain', 'GitHub Copilot', 'Claude Code', 'OpenClaw'],
};

const CREATIVE = ['Unreal Engine', 'Unity', 'Adobe Premiere'];

describe('Skills', () => {
  it('renders the section heading', () => {
    render(<Skills />);
    expect(screen.getByRole('heading', {level: 2, name: 'Tools I build with.'})).toBeInTheDocument();
  });

  it.each(Object.entries(PROFESSIONAL))('lists every %s technology under its category', (category, names) => {
    render(<Skills />);
    expect(screen.getByRole('heading', {level: 3, name: category})).toBeInTheDocument();
    const items = within(screen.getByRole('list', {name: category})).getAllByRole('listitem');
    expect(items.map(item => item.textContent)).toEqual(names);
  });

  it('keeps creative projects in their own block, apart from the professional stack', () => {
    render(<Skills />);
    const creativeList = screen.getByRole('list', {name: 'Creative & Game Projects'});
    expect(
      within(creativeList)
        .getAllByRole('listitem')
        .map(item => item.textContent),
    ).toEqual(CREATIVE);

    // The professional categories share one grid; the creative list must live outside it.
    const professionalGrid = screen.getByRole('list', {name: 'Frontend'}).parentElement?.parentElement as HTMLElement;
    expect(professionalGrid).toContainElement(screen.getByRole('list', {name: 'AI & Automation'}));
    expect(professionalGrid).not.toContainElement(creativeList);
  });

  it('hides logos from assistive tech so each item is announced once, by name', () => {
    const {container} = render(<Skills />);
    const logos = container.querySelectorAll('li svg');
    expect(logos).toHaveLength(24);
    logos.forEach(logo => expect(logo).toHaveAttribute('aria-hidden', 'true'));
  });
});
