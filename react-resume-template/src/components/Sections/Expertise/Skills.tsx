import type {FC} from 'react';

import {SectionId} from '@/data/data';
import {CREATIVE_STACK, PROFESSIONAL_STACK, type TechCategory} from '@/data/skills';
import {cn} from '@/lib/utils';

import Reveal from '../../motion/Reveal';
import {StaggerGroup, StaggerItem} from '../../motion/Stagger';

const CATEGORY_HEADING = 'text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground';

const ITEM_HOVER =
  'motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-y-1';

const headingId = (title: string): string => `tools-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

const TechList: FC<{category: TechCategory}> = ({category}) => (
  <ul
    aria-labelledby={headingId(category.title)}
    className="grid grid-cols-3 gap-x-2 gap-y-6 min-[380px]:grid-cols-4 sm:grid-cols-5">
    {category.technologies.map(({name, Icon, color, href}) => (
      <li key={name}>
        <a
          className="group flex cursor-pointer flex-col items-center gap-3 text-center"
          href={href}
          rel="noopener noreferrer"
          target="_blank">
          <Icon aria-hidden className={cn('size-9 shrink-0 sm:size-10', color, ITEM_HOVER)} />
          <span className={cn('text-sm font-medium text-balance text-foreground/80 sm:text-sm', ITEM_HOVER)}>
            {name}
          </span>
        </a>
      </li>
    ))}
  </ul>
);

const Skills: FC = () => (
  <section
    id={SectionId.Skills}
    className="mx-auto mt-20 w-[87%] max-w-[73rem] scroll-mt-20 border-t border-border pt-14 lg:mt-28">
    <Reveal>
      <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">Technical skills</p>
      <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">Tools I build with.</h2>
      <p className="mt-3 max-w-2xl text-base text-muted-foreground">
        Technologies I use to build, ship and maintain software.
      </p>
    </Reveal>

    <StaggerGroup className="mt-12 grid grid-cols-1 gap-y-14 lg:grid-cols-2 lg:gap-x-20 lg:gap-y-16" stagger={0.08}>
      {PROFESSIONAL_STACK.map(category => (
        <StaggerItem key={category.title}>
          <h3 className={cn(CATEGORY_HEADING, 'mb-6')} id={headingId(category.title)}>
            {category.title}
          </h3>
          <TechList category={category} />
        </StaggerItem>
      ))}
    </StaggerGroup>

    {/* Personal work sits apart from the professional stack: own row, divider, side note. */}
    <Reveal className="mt-12 grid grid-cols-1 gap-y-6 border-t border-border pt-10 lg:grid-cols-2 lg:gap-x-20">
      <div>
        <h3 className={CATEGORY_HEADING} id={headingId(CREATIVE_STACK.title)}>
          {CREATIVE_STACK.title}
        </h3>
        <p className="mt-3 max-w-sm text-sm text-muted-foreground">
          Personal projects in game development and video, outside the day-to-day engineering stack.
        </p>
      </div>
      <TechList category={CREATIVE_STACK} />
    </Reveal>
  </section>
);

Skills.displayName = 'Skills';

export default Skills;
