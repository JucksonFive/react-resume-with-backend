import {profile} from '../data/profile';

/**
 * Site-wide SEO constants.
 *
 * `SITE_URL` is the canonical origin (HTTPS, `www`). The apex domain and HTTP
 * redirect here at the Vercel edge. `next-sitemap.config.js` repeats this value
 * because it cannot import TypeScript; `site.test.ts` keeps the two in sync.
 */
export const SITE_URL = 'https://www.jukkis.eu';
export const SITE_NAME = profile.name;
export const SITE_LANGUAGE = 'en';
export const OPEN_GRAPH_LOCALE = 'en_US';

/**
 * Resolves a site path against the canonical origin.
 *
 * @param path - Absolute path such as `/` or `/api/og?v=3`.
 * @returns The absolute canonical URL, e.g. `https://www.jukkis.eu/`.
 */
export const toAbsoluteUrl = (path: string): string => new URL(path, SITE_URL).toString();

/** Stable JSON-LD node identifiers, so every page and tool refers to the same entities. */
export const ENTITY_IDS = {
  person: `${SITE_URL}/#person`,
  website: `${SITE_URL}/#website`,
  profilePage: `${SITE_URL}/#profilepage`,
} as const;
