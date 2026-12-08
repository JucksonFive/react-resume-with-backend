/**
 * Verified professional identity facts.
 *
 * Single source of truth for who the site is about. Visible copy (hero, about,
 * footer, contact links), page metadata, JSON-LD and the OG image all read from
 * here, so search engines and AI assistants see one consistent identity.
 *
 * Only add facts the owner has confirmed. Structured data must match visible
 * content, so anything added here should also be rendered on the page.
 */

interface ProfileLocation {
  readonly locality: string;
  readonly countryName: string;
  /** ISO 3166-1 alpha-2 country code. */
  readonly countryCode: string;
}

interface ProfileEducation {
  readonly institution: string;
  readonly url: string;
  readonly field: string;
}

interface ProfileLinks {
  readonly github: string;
  readonly linkedin: string;
}

export interface Profile {
  readonly name: string;
  /** Nickname used in the hero headline. */
  readonly alternateName: string;
  readonly jobTitle: string;
  readonly location: ProfileLocation;
  readonly email: string;
  readonly education: ProfileEducation;
  readonly links: ProfileLinks;
  /** Short, self-contained, citable summary rendered under the About heading. */
  readonly summary: string;
  /** Freelance and consulting services; each phrase must appear in the visible About text. */
  readonly services: ReadonlyArray<string>;
}

export const profile: Profile = {
  name: 'Jukka-Pekka Lappalainen',
  alternateName: 'Jukkis',
  jobTitle: 'Full-Stack Developer',
  location: {locality: 'Nurmijärvi', countryName: 'Finland', countryCode: 'FI'},
  email: 'jukka-pekka.lappalainen@outlook.com',
  education: {institution: 'University of Jyväskylä', url: 'https://www.jyu.fi/en', field: 'ICT'},
  links: {
    github: 'https://github.com/JucksonFive',
    linkedin: 'https://www.linkedin.com/in/jukka-pekka-lappalainen-0365001a7/',
  },
  summary:
    'Full-stack developer based in Nurmijärvi, Finland. I build web applications with TypeScript and React, Java and Spring Boot, Python and Node.js, deployed on AWS with CI/CD and automated tests. Available for freelance and consulting work.',
  services: ['Full-stack web application development', 'AWS cloud and CI/CD pipelines', 'Test automation'],
};

/** Verified public profiles, used for `sameAs` and `rel="me"` links. */
export const profileSameAs: ReadonlyArray<string> = [profile.links.github, profile.links.linkedin];
