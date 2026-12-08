import {AcademicCapIcon, BuildingOfficeIcon, CalendarIcon, MapIcon} from '@heroicons/react/24/outline';

import GithubIcon from '../components/Icon/GithubIcon';
import LinkedInIcon from '../components/Icon/LinkedInIcon';
import getAge from '../functions/calculateMyAge';
import testimonialImage from '../images/testimonial.webp';
import {About, Social, TestimonialSection} from './dataDef';
import {profile} from './profile';

/**
 * Section definition
 */
export const SectionId = {
  Hero: 'hero',
  About: 'about',
  Contact: 'contact',
  Expertise: 'expertise',
  Projects: 'projects',
  Stats: 'stats',
  Testimonials: 'testimonials',
} as const;

export type SectionId = (typeof SectionId)[keyof typeof SectionId];

/**
 * About section
 */
export const aboutData: About = {
  // Paragraphs are separated by blank lines; the first one is the terminal's lead.
  // Every phrase in `profile.services` and `KNOWS_ABOUT_TOPICS` (src/seo/structuredData.ts)
  // must appear here verbatim, because structured data may only claim what the page shows.
  description: [
    `I'm a full-stack developer based in ${profile.location.locality}, ${profile.location.countryName}. I build web applications end to end: TypeScript and React on the frontend, Java with Spring Boot, Python and Node.js on the backend. I have been shipping production software since 2022.`,
    'My day-to-day stack also covers AWS, CI/CD pipelines with GitHub Actions and OIDC-based IAM roles, and test automation with Playwright, Vitest and Jest. I use AI coding tools such as Claude Code and GitHub Copilot as part of my development workflow.',
    `I studied ${profile.education.field} at the ${profile.education.institution} and have a background in ethical hacking, covering web and system security. I also have extensive experience in sound engineering, which exposed me to both hardware and software and taught me to troubleshoot methodically.`,
    "I'm available for freelance and consulting work in full-stack web application development, AWS cloud and CI/CD pipelines, and test automation. Get in touch by email or through the chat button.",
  ].join('\n\n'),
  aboutItems: [
    {label: 'Location', text: `${profile.location.locality}, ${profile.location.countryName}`, Icon: MapIcon},
    {label: 'Age', text: getAge('05/25/1988'), Icon: CalendarIcon},
    {label: 'Study', text: `${profile.education.field}, ${profile.education.institution}`, Icon: AcademicCapIcon},
    {label: 'Employment', text: `${profile.jobTitle} · freelance & consulting`, Icon: BuildingOfficeIcon},
  ],
};

/**
 * Portfolio section
 */

/**
 * Testimonial section
 */
export const testimonial: TestimonialSection = {
  imageSrc: testimonialImage,
  testimonials: [
    {
      name: 'Steve Jobs',
      text: "Your work is going to fill a large part of your life, and the only way to be truly satisfied is to do what you believe is great work. And the only way to do great work is to love what you do. If you haven't found it yet, keep looking. Don't settle. As with all matters of the heart, you'll know when you find it.",
    },
    {
      name: 'Emo Philips',
      text: 'A computer once beat me at chess, but it was no match for me at kick boxing.',
    },
    {
      name: 'Craig Bruce',
      text: 'It’s hardware that makes a machine fast. It’s software that makes a fast machine slow.',
    },
    {
      name: 'Homer Simpson, in response to the message, “Press any key”',
      text: 'Where is the ‘any’ key?',
    },
  ],
};

/**
 * Social items
 */
export const socialLinks: Social[] = [
  {label: 'Github', Icon: GithubIcon, href: profile.links.github},
  {label: 'LinkedIn', Icon: LinkedInIcon, href: profile.links.linkedin},
];
