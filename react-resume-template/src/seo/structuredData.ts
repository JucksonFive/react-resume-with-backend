import type {PortfolioItem} from '../data/dataDef';
import {profile, profileSameAs} from '../data/profile';
import {getTechnologyNames} from '../data/skills';
import type {JsonLdGraph, JsonLdNode, JsonLdValue} from './jsonLd';
import {homePageMeta} from './metadata';
import {ENTITY_IDS, SITE_LANGUAGE, SITE_NAME, SITE_URL, toAbsoluteUrl} from './site';

/**
 * Schema.org JSON-LD for the home page, built from the same data the page renders.
 *
 * Every fact here must be visible on the page: `knowsAbout` comes from the
 * skills grid, `description` from the About summary, services from the About
 * text. `production.seo.test.ts` checks this against the built HTML.
 */

/** Topics beyond the technology list; each phrase appears verbatim in the About text. */
export const KNOWS_ABOUT_TOPICS: ReadonlyArray<string> = [
  'Web application development',
  'Test automation',
  'Ethical hacking',
  'Sound engineering',
];

/** A project as described in structured data. */
export interface ProjectSummary {
  readonly title: string;
  readonly description?: string;
  readonly liveUrl?: string;
  readonly repositoryUrl?: string;
  readonly imageUrl?: string;
  readonly dateModified?: string;
}

export interface HomeStructuredDataInput {
  readonly profileImageUrl?: string;
  readonly projects: ReadonlyArray<ProjectSummary>;
}

/**
 * Accepts a CMS-provided link only when it is an absolute http(s) URL.
 *
 * @param value - Raw string from the CMS.
 * @returns The normalized URL, or `undefined` for empty, relative or non-http(s) values.
 */
export const toHttpUrl = (value: string | undefined): string | undefined => {
  if (!value) {
    return undefined;
  }

  try {
    const url = new URL(value);
    const isHttp = url.protocol === 'https:' || url.protocol === 'http:';

    return isHttp ? url.toString() : undefined;
  } catch {
    return undefined;
  }
};

/**
 * Drops `undefined` properties so optional facts are omitted rather than emitted empty.
 *
 * @param node - Node whose values may be `undefined`.
 * @returns A JSON-LD node containing only defined values.
 */
const withDefinedValues = (node: Readonly<Record<string, JsonLdValue | undefined>>): JsonLdNode =>
  Object.fromEntries(Object.entries(node).filter((entry): entry is [string, JsonLdValue] => entry[1] !== undefined));

/**
 * Converts a title into an ASCII slug for use in a node `@id`.
 *
 * @param title - Project title.
 * @returns Lowercase, hyphen-separated slug; `project` when nothing usable remains.
 */
const toSlug = (title: string): string =>
  title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'project';

/**
 * Collapses runs of whitespace (CMS text often contains line-wrap indentation).
 *
 * @param text - Raw CMS text.
 * @returns Single-spaced, trimmed text, or `undefined` when empty.
 */
const normalizeWhitespace = (text: string | undefined): string | undefined => {
  const normalized = text?.replace(/\s+/g, ' ').trim();

  return normalized || undefined;
};

/**
 * Maps a CMS portfolio item to the facts shown on its project card and modal.
 *
 * @param item - Portfolio item from Sanity.
 * @param imageUrl - Absolute URL of the card image, if one could be built.
 * @returns The project summary used for structured data.
 */
export const toProjectSummary = (item: PortfolioItem, imageUrl?: string): ProjectSummary => ({
  title: item.title,
  description: normalizeWhitespace(item.modalDescription || item.description),
  liveUrl: toHttpUrl(item.url),
  repositoryUrl: toHttpUrl(item.gitUrl),
  imageUrl: toHttpUrl(imageUrl),
  dateModified: typeof item._updatedAt === 'string' ? item._updatedAt : undefined,
});

/**
 * Builds the Person node: the stable identity every other node refers to.
 *
 * @param profileImageUrl - Absolute URL of the profile photo, if available.
 * @returns The Person node.
 */
const buildPersonNode = (profileImageUrl: string | undefined): JsonLdNode =>
  withDefinedValues({
    '@type': 'Person',
    '@id': ENTITY_IDS.person,
    name: profile.name,
    alternateName: profile.alternateName,
    url: toAbsoluteUrl('/'),
    image: toHttpUrl(profileImageUrl),
    jobTitle: profile.jobTitle,
    description: profile.summary,
    email: `mailto:${profile.email}`,
    homeLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: profile.location.locality,
        addressCountry: profile.location.countryCode,
      },
    },
    alumniOf: {'@type': 'CollegeOrUniversity', name: profile.education.institution, url: profile.education.url},
    knowsAbout: [...getTechnologyNames(), ...KNOWS_ABOUT_TOPICS],
    makesOffer: profile.services.map(service => ({
      '@type': 'Offer',
      itemOffered: {'@type': 'Service', name: service},
    })),
    sameAs: [...profileSameAs],
  });

/**
 * Builds the WebSite node, which also supplies the site name shown in Google results.
 *
 * @returns The WebSite node.
 */
const buildWebSiteNode = (): JsonLdNode => ({
  '@type': 'WebSite',
  '@id': ENTITY_IDS.website,
  url: toAbsoluteUrl('/'),
  name: SITE_NAME,
  alternateName: [profile.alternateName, new URL(SITE_URL).hostname.replace(/^www\./, '')],
  inLanguage: SITE_LANGUAGE,
  publisher: {'@id': ENTITY_IDS.person},
});

/**
 * Builds the ProfilePage node, declaring the Person as the page's main entity.
 *
 * @returns The ProfilePage node.
 */
const buildProfilePageNode = (): JsonLdNode => ({
  '@type': 'ProfilePage',
  '@id': ENTITY_IDS.profilePage,
  url: toAbsoluteUrl('/'),
  name: homePageMeta.title,
  description: homePageMeta.description,
  inLanguage: SITE_LANGUAGE,
  isPartOf: {'@id': ENTITY_IDS.website},
  mainEntity: {'@id': ENTITY_IDS.person},
});

/**
 * Builds one node per project: SoftwareSourceCode when a repository is linked, CreativeWork otherwise.
 *
 * @param projects - Projects in display order.
 * @returns Project nodes with unique `@id`s, all credited to the Person.
 */
const buildProjectNodes = (projects: ReadonlyArray<ProjectSummary>): ReadonlyArray<JsonLdNode> => {
  const slugCounts = new Map<string, number>();

  return projects.map(project => {
    const slug = toSlug(project.title);
    const occurrence = (slugCounts.get(slug) ?? 0) + 1;
    slugCounts.set(slug, occurrence);
    const uniqueSlug = occurrence === 1 ? slug : `${slug}-${occurrence}`;
    const hasRepository = project.repositoryUrl !== undefined;

    return withDefinedValues({
      '@type': hasRepository ? 'SoftwareSourceCode' : 'CreativeWork',
      '@id': `${SITE_URL}/#project-${uniqueSlug}`,
      name: project.title,
      description: project.description,
      url: project.liveUrl ?? project.repositoryUrl,
      codeRepository: project.repositoryUrl,
      image: project.imageUrl,
      dateModified: project.dateModified,
      creator: {'@id': ENTITY_IDS.person},
    });
  });
};

/**
 * Builds the complete JSON-LD graph for the home page.
 *
 * @param input - Prerendered profile photo and projects; projects may be empty.
 * @returns A single `@graph` document linking Person, WebSite, ProfilePage and projects.
 */
export const buildHomeStructuredData = (input: HomeStructuredDataInput): JsonLdGraph => ({
  '@context': 'https://schema.org',
  '@graph': [
    buildPersonNode(input.profileImageUrl),
    buildWebSiteNode(),
    buildProfilePageNode(),
    ...buildProjectNodes(input.projects),
  ],
});
