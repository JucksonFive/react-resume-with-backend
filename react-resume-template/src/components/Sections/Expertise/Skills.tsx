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
import {TbRobot, TbShieldLock} from 'react-icons/tb';
import {VscBeaker, VscGitPullRequest} from 'react-icons/vsc';

import {cn} from '@/lib/utils';

import Reveal from '../../motion/Reveal';
import {StaggerGroup, StaggerItem} from '../../motion/Stagger';

interface Technology {
  name: string;
  Icon: IconType;
  /** Tailwind text-color class carrying the brand color. */
  color: string;
  /** URL to the technology's official documentation. */
  href: string;
}

interface TechCategory {
  title: string;
  technologies: readonly Technology[];
}

const PROFESSIONAL_STACK: readonly TechCategory[] = [
  {
    title: 'Frontend',
    technologies: [
      {name: 'TypeScript', Icon: SiTypescript, color: 'text-[#3178C6]', href: 'https://www.typescriptlang.org/docs/'},
      {name: 'React', Icon: FaReact, color: 'text-[#61DAFB]', href: 'https://react.dev/'},
      {name: 'Vite', Icon: SiVite, color: 'text-[#646CFF]', href: 'https://vite.dev/'},
      {name: 'Tailwind CSS', Icon: SiTailwindcss, color: 'text-[#06B6D4]', href: 'https://tailwindcss.com/docs/'},
    ],
  },
  {
    title: 'Backend',
    technologies: [
      {name: 'Java', Icon: FaJava, color: 'text-[#E76F00]', href: 'https://docs.oracle.com/en/java/'},
      {name: 'Spring Boot', Icon: SiSpringboot, color: 'text-[#6DB33F]', href: 'https://docs.spring.io/spring-boot/'},
      {name: 'Python', Icon: SiPython, color: 'text-[#3776AB]', href: 'https://docs.python.org/'},
      {name: 'Node.js', Icon: FaNodeJs, color: 'text-[#339933]', href: 'https://nodejs.org/en/docs/'},
    ],
  },
  {
    title: 'Cloud & DevOps',
    technologies: [
      {name: 'AWS', Icon: FaAws, color: 'text-[#FF9900]', href: 'https://docs.aws.amazon.com/'},
      {
        name: 'GitHub Actions',
        Icon: SiGithubactions,
        color: 'text-[#2088FF]',
        href: 'https://docs.github.com/en/actions',
      },
      {
        name: 'CI/CD',
        Icon: VscGitPullRequest,
        color: 'text-primary',
        href: 'https://docs.github.com/en/actions/use-cases-and-examples/creating-an-example-workflow',
      },
      {
        name: 'OIDC / IAM',
        Icon: TbShieldLock,
        color: 'text-[#FF9900]',
        href: 'https://docs.github.com/en/actions/security-for-github-actions/security-hardening-your-deployments/about-security-hardening-with-openid-connect',
      },
    ],
  },
  {
    title: 'Testing & Quality',
    technologies: [
      {name: 'Playwright', Icon: VscBeaker, color: 'text-[#2EAD33]', href: 'https://playwright.dev/docs/intro'},
      {name: 'Vitest', Icon: SiVitest, color: 'text-[#6E9F18]', href: 'https://vitest.dev/'},
      {name: 'Jest', Icon: SiJest, color: 'text-[#C21325]', href: 'https://jestjs.io/docs/getting-started'},
    ],
  },
  {
    title: 'AI & Automation',
    technologies: [
      {name: 'LLM APIs', Icon: BsOpenai, color: 'text-[#10A37F]', href: 'https://platform.openai.com/docs/'},
      {
        name: 'LangChain',
        Icon: SiLangchain,
        color: 'text-[#1C3C3C]',
        href: 'https://python.langchain.com/docs/introduction/',
      },
      {name: 'GitHub Copilot', Icon: GoCopilot, color: 'text-foreground', href: 'https://docs.github.com/en/copilot'},
      {
        name: 'Claude Code',
        Icon: BsAnthropic,
        color: 'text-[#D97757]',
        href: 'https://docs.anthropic.com/en/docs/claude-code/overview',
      },
      {name: 'OpenClaw', Icon: TbRobot, color: 'text-foreground', href: 'https://openclaw.ai/'},
    ],
  },
];

const CREATIVE_STACK: TechCategory = {
  title: 'Creative & Game Projects',
  technologies: [
    {
      name: 'Unreal Engine',
      Icon: SiUnrealengine,
      color: 'text-foreground',
      href: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/',
    },
    {name: 'Unity', Icon: SiUnity, color: 'text-foreground', href: 'https://docs.unity.com/'},
    {
      name: 'Adobe Premiere',
      Icon: FaFilm,
      color: 'text-[#9999FF]',
      href: 'https://helpx.adobe.com/premiere-pro/user-guide.html',
    },
  ],
};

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
