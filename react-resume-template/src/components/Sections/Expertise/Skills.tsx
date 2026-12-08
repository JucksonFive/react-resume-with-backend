import {FC} from 'react';

import {CREATIVE_STACK, PROFESSIONAL_STACK, type TechCategory} from '@/data/skills';
import {cn} from '@/lib/utils';

import Reveal from '../../motion/Reveal';
import {StaggerGroup, StaggerItem} from '../../motion/Stagger';

const CATEGORY_HEADING = 'text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground';

const ITEM_HOVER =
  'motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-y-1';

const headingId = (title: string): string => `tools-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

// Fixed four-column grid so logos line up across every category, on every screen size.
const TechList: FC<{category: TechCategory}> = ({category}) => (
  <ul aria-labelledby={headingId(category.title)} className="grid grid-cols-4 gap-x-3 gap-y-8">
    {category.technologies.map(({name, Icon, color, href}) => (
      <li key={name}>
        <a
          className="group flex cursor-pointer flex-col items-center gap-3 text-center"
          href={href}
          rel="noopener noreferrer"
          target="_blank">
          <Icon aria-hidden className={cn('size-9 shrink-0 sm:size-10', color, ITEM_HOVER)} />
          <span className={cn('text-xs font-semibold text-balance text-foreground/80 sm:text-sm', ITEM_HOVER)}>
            {name}
          </span>
        </a>
      </li>
    ))}
  </ul>
);

const Skills: FC = () => (
  <div className="mt-24 sm:mt-32">
    <Reveal>
      <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">Technical expertise</p>
      <h2 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Tools I build with.</h2>
      <p className="mt-3 max-w-2xl text-base text-muted-foreground">
        Technologies I use to build, ship and maintain software.
      </p>
    </Reveal>

    <StaggerGroup className="mt-14 grid grid-cols-1 gap-y-14 lg:grid-cols-2 lg:gap-x-20 lg:gap-y-16" stagger={0.08}>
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
    <Reveal className="mt-16 grid grid-cols-1 gap-y-6 border-t border-border pt-12 lg:mt-20 lg:grid-cols-2 lg:gap-x-20 lg:pt-16">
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
  </div>
);

Skills.displayName = 'Skills';

export default Skills;
