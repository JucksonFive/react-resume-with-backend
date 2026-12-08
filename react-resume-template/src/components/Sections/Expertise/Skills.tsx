import {FC} from 'react';
import type {IconType} from 'react-icons';
import {BsAnthropic, BsOpenai} from 'react-icons/bs';
import {FaAws, FaFilm, FaJava, FaNodeJs, FaReact} from 'react-icons/fa6';
import {GoCopilot} from 'react-icons/go';
import {
  SiGithubactions,
  SiJest,
  SiLangchain,
  SiPython,
  SiSpringboot,
  SiTailwindcss,
  SiTypescript,
  SiUnity,
  SiUnrealengine,
  SiVite,
  SiVitest,
} from 'react-icons/si';
import {TbShieldLock} from 'react-icons/tb';
import {VscBeaker, VscGitPullRequest} from 'react-icons/vsc';

import {cn} from '@/lib/utils';

import Reveal from '../../motion/Reveal';
import {StaggerGroup, StaggerItem} from '../../motion/Stagger';

interface Technology {
  name: string;
  Icon: IconType;
  /** Tailwind text-color class carrying the brand color. */
  color: string;
}

interface TechCategory {
  title: string;
  technologies: readonly Technology[];
}

const PROFESSIONAL_STACK: readonly TechCategory[] = [
  {
    title: 'Frontend',
    technologies: [
      {name: 'TypeScript', Icon: SiTypescript, color: 'text-[#3178C6]'},
      {name: 'React', Icon: FaReact, color: 'text-[#61DAFB]'},
      {name: 'Vite', Icon: SiVite, color: 'text-[#646CFF]'},
      {name: 'Tailwind CSS', Icon: SiTailwindcss, color: 'text-[#06B6D4]'},
    ],
  },
  {
    title: 'Backend',
    technologies: [
      {name: 'Java', Icon: FaJava, color: 'text-[#E76F00]'},
      {name: 'Spring Boot', Icon: SiSpringboot, color: 'text-[#6DB33F]'},
      {name: 'Python', Icon: SiPython, color: 'text-[#3776AB]'},
      {name: 'Node.js', Icon: FaNodeJs, color: 'text-[#339933]'},
    ],
  },
  {
    title: 'Cloud & DevOps',
    technologies: [
      {name: 'AWS', Icon: FaAws, color: 'text-[#FF9900]'},
      {name: 'GitHub Actions', Icon: SiGithubactions, color: 'text-[#2088FF]'},
      {name: 'CI/CD', Icon: VscGitPullRequest, color: 'text-primary'},
      {name: 'OIDC / IAM', Icon: TbShieldLock, color: 'text-[#FF9900]'},
    ],
  },
  {
    title: 'Testing & Quality',
    technologies: [
      {name: 'Playwright', Icon: VscBeaker, color: 'text-[#2EAD33]'},
      {name: 'Vitest', Icon: SiVitest, color: 'text-[#6E9F18]'},
      {name: 'Jest', Icon: SiJest, color: 'text-[#C21325]'},
    ],
  },
  {
    title: 'AI & Automation',
    technologies: [
      {name: 'LLM APIs', Icon: BsOpenai, color: 'text-[#10A37F]'},
      {name: 'LangChain', Icon: SiLangchain, color: 'text-[#1C3C3C]'},
      {name: 'GitHub Copilot', Icon: GoCopilot, color: 'text-foreground'},
      {name: 'Claude Code', Icon: BsAnthropic, color: 'text-[#D97757]'},
    ],
  },
];

const CREATIVE_STACK: TechCategory = {
  title: 'Creative & Game Projects',
  technologies: [
    {name: 'Unreal Engine', Icon: SiUnrealengine, color: 'text-foreground'},
    {name: 'Unity', Icon: SiUnity, color: 'text-foreground'},
    {name: 'Adobe Premiere', Icon: FaFilm, color: 'text-[#9999FF]'},
  ],
};

const CATEGORY_HEADING = 'text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground';

const LOGO_HOVER =
  'motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:-translate-y-1';

const headingId = (title: string): string => `tools-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

// Fixed four-column grid so logos line up across every category, on every screen size.
const TechList: FC<{category: TechCategory}> = ({category}) => (
  <ul aria-labelledby={headingId(category.title)} className="grid grid-cols-4 gap-x-3 gap-y-8">
    {category.technologies.map(({name, Icon, color}) => (
      <li className="group flex flex-col items-center gap-3 text-center" key={name}>
        <Icon aria-hidden className={cn('size-9 shrink-0 sm:size-10', color, LOGO_HOVER)} />
        <span className="text-xs font-semibold text-balance text-foreground/80 sm:text-sm">{name}</span>
      </li>
    ))}
  </ul>
);

const Skills: FC = () => (
  <div className="mt-24 sm:mt-32">
    <Reveal>
      <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">Technical expertise</p>
      <h3 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Tools I build with.</h3>
      <p className="mt-3 max-w-2xl text-base text-muted-foreground">
        Technologies I use to build, ship and maintain software.
      </p>
    </Reveal>

    <StaggerGroup className="mt-14 grid grid-cols-1 gap-y-14 lg:grid-cols-2 lg:gap-x-20 lg:gap-y-16" stagger={0.08}>
      {PROFESSIONAL_STACK.map(category => (
        <StaggerItem key={category.title}>
          <h4 className={cn(CATEGORY_HEADING, 'mb-6')} id={headingId(category.title)}>
            {category.title}
          </h4>
          <TechList category={category} />
        </StaggerItem>
      ))}
    </StaggerGroup>

    {/* Personal work sits apart from the professional stack: own row, divider, side note. */}
    <Reveal className="mt-16 grid grid-cols-1 gap-y-6 border-t border-border pt-12 lg:mt-20 lg:grid-cols-2 lg:gap-x-20 lg:pt-16">
      <div>
        <h4 className={CATEGORY_HEADING} id={headingId(CREATIVE_STACK.title)}>
          {CREATIVE_STACK.title}
        </h4>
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
