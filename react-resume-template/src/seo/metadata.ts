import {profile} from '../data/profile';
import {toAbsoluteUrl} from './site';

/**
 * Per-page metadata, rendered into `<head>` by `components/Layout/Page.tsx`.
 *
 * Keep titles under ~60 characters and descriptions between ~70 and 160 so
 * search results show them untruncated; `metadata.test.ts` enforces this.
 */

export const ROBOTS_INDEX = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
export const ROBOTS_NOINDEX = 'noindex, follow';

interface OpenGraphImage {
  readonly url: string;
  readonly width: number;
  readonly height: number;
  readonly alt: string;
}

export interface PageMeta {
  readonly title: string;
  readonly description: string;
  readonly robots: string;
  /** Canonical path; omitted on pages that must not be indexed. */
  readonly canonicalPath?: string;
  readonly openGraphImage?: OpenGraphImage;
}

/** Bump `v` whenever the OG image design changes, so social networks refetch it. */
const DEFAULT_OPEN_GRAPH_IMAGE: OpenGraphImage = {
  url: toAbsoluteUrl('/api/og?v=3'),
  width: 1200,
  height: 630,
  alt: `${profile.name} — ${profile.jobTitle} in ${profile.location.locality}, ${profile.location.countryName}`,
};

export const homePageMeta: PageMeta = {
  title: `${profile.name} – ${profile.jobTitle} in ${profile.location.countryName}`,
  description: `Full-stack developer in ${profile.location.locality}, ${profile.location.countryName}: TypeScript, React, Java, Spring Boot, Python, Node.js and AWS. Available for freelance and consulting work.`,
  robots: ROBOTS_INDEX,
  canonicalPath: '/',
  openGraphImage: DEFAULT_OPEN_GRAPH_IMAGE,
};

export const notFoundPageMeta: PageMeta = {
  title: `Page Not Found | ${profile.name}`,
  description: "The page you're looking for doesn't exist.",
  robots: ROBOTS_NOINDEX,
};

/** Placeholder page: reachable, but kept out of search results and the sitemap. */
export const audioPlayerPageMeta: PageMeta = {
  title: `Audio Player | ${profile.name}`,
  description: 'Audio player placeholder page.',
  robots: ROBOTS_NOINDEX,
};
