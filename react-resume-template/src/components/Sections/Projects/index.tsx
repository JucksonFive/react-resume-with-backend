import {SearchX} from 'lucide-react';
import {FC, memo, useCallback, useMemo, useState} from 'react';

import type {PortfolioItem} from '../../../data/dataDef';
import usePortfolioItems from '../../../hooks/usePortfolioItems';
import Reveal from '../../motion/Reveal';
import {StaggerGroup, StaggerItem} from '../../motion/Stagger';
import ProjectCard from './ProjectCard';
import ProjectModal from './ProjectModal';

type Category = 'all' | 'audio' | 'fullstack' | 'game';

const CATEGORIES: readonly {value: Category; label: string}[] = [
  {value: 'all', label: 'All'},
  {value: 'fullstack', label: 'Full-stack'},
  {value: 'game', label: 'Game'},
  {value: 'audio', label: 'Audio'},
] as const;

const Skeleton: FC = () => (
  <div className="flex flex-col gap-3">
    <div className="aspect-[16/10] animate-pulse rounded-2xl bg-muted" />
    <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
    <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
  </div>
);

type ProjectsProps = Readonly<{
  /** Items prerendered by `getStaticProps`; `undefined` makes the browser fetch them. */
  initialItems?: ReadonlyArray<PortfolioItem>;
}>;

/**
 * Projects section: filterable grid of portfolio items with a details modal.
 *
 * Prerendered items render immediately, so the cards are in the initial HTML.
 *
 * @param props - Optional prerendered portfolio items.
 * @returns The Projects section.
 */
const Projects: FC<ProjectsProps> = memo(({initialItems}) => {
  const {data, isLoading, error, refetch} = usePortfolioItems(initialItems);
  const [filter, setFilter] = useState<Category>('all');
  const [selected, setSelected] = useState<PortfolioItem | null>(null);

  const handleSelect = useCallback((item: PortfolioItem) => setSelected(item), []);
  const handleClose = useCallback(() => setSelected(null), []);

  const filtered = useMemo(() => {
    if (filter === 'all') return data;
    return data.filter(item => item.category === filter);
  }, [data, filter]);

  return (
    <section
      className="mx-auto mt-20 w-[87%] max-w-[73rem] scroll-mt-20 border-t border-border pt-14 lg:mt-28"
      id="projects">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <Reveal>
          <p className="text-xs font-semibold tracking-[.16em] text-primary uppercase">Selected work</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Projects<span className="text-primary">.</span>
          </h2>
        </Reveal>
        <div aria-label="Filter projects by category" className="flex flex-wrap gap-1" role="group">
          {CATEGORIES.map(({value, label}) => (
            <button
              type="button"
              key={value}
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
              className="min-h-11 cursor-pointer rounded-full px-2.5 text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:bg-primary aria-pressed:text-primary-foreground sm:px-5 sm:text-base">
              {label}
            </button>
          ))}
        </div>
      </div>
      <p className="sr-only" role="status">
        {!error && !isLoading && filtered.length + (filtered.length === 1 ? ' project' : ' projects')}
      </p>
      <div className="mt-8">
        {error ? (
          <div
            className="rounded-2xl border border-destructive/40 bg-destructive/5 p-6 text-sm text-red-800"
            role="alert">
            Couldn&apos;t load projects.{' '}
            <button className="underline" onClick={refetch} type="button">
              Retry
            </button>
          </div>
        ) : isLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({length: 6}).map((_, i) => (
              <Skeleton key={i} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <SearchX aria-hidden="true" className="size-10 text-muted-foreground" />
            <p className="text-muted-foreground">No projects in this category yet — check back soon.</p>
          </div>
        ) : (
          <StaggerGroup className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" key={filter} stagger={0.06}>
            {filtered.map((item, i) => (
              <StaggerItem className="h-full" direction="up" key={`${item.title}-${i}`}>
                <ProjectCard item={item} onSelect={handleSelect} />
              </StaggerItem>
            ))}
          </StaggerGroup>
        )}
      </div>
      <ProjectModal item={selected} onClose={handleClose} />
    </section>
  );
});

Projects.displayName = 'Projects';

export default Projects;
