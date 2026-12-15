import type {IconType} from 'react-icons';
import {BsAnthropic, BsOpenai} from 'react-icons/bs';
import {FaAws, FaFilm, FaJava, FaNodeJs, FaReact} from 'react-icons/fa6';
import {GoCopilot} from 'react-icons/go';
import {
  SiDatadog,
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

/**
 * Technology stack shown in the "Tools I build with." grid.
 *
 * Single source of truth for both the visible skills list and the JSON-LD
 * `knowsAbout` property, so structured data can never drift from the page.
 */

interface Technology {
  readonly name: string;
  readonly Icon: IconType;
  /** Tailwind text-color class carrying the brand color. */
  readonly color: string;
  /** URL to the technology's official documentation. */
  readonly href: string;
}

export interface TechCategory {
  readonly title: string;
  readonly technologies: ReadonlyArray<Technology>;
}

export const PROFESSIONAL_STACK: ReadonlyArray<TechCategory> = [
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
      {name: 'Datadog', Icon: SiDatadog, color: 'text-[#632CA6]', href: 'https://docs.datadoghq.com/'},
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

export const CREATIVE_STACK: TechCategory = {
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

/**
 * Lists the names of the professional technologies in display order.
 *
 * @param categories - Categories to flatten; defaults to the professional stack.
 * @returns Technology names, e.g. for JSON-LD `knowsAbout`.
 */
export const getTechnologyNames = (
  categories: ReadonlyArray<TechCategory> = PROFESSIONAL_STACK,
): ReadonlyArray<string> => categories.flatMap(category => category.technologies.map(technology => technology.name));
