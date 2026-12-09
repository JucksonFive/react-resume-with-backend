import type {PortfolioItem, SanityImage, SanityQuoteBackground} from '../data/dataDef';

/**
 * Sanity content shown on the home page, and the rules for prerendering it.
 *
 * The home page prerenders projects and the profile photo with Incremental
 * Static Regeneration so crawlers that do not execute JavaScript (OAI-SearchBot,
 * PerplexityBot, most social preview bots) receive them in the initial HTML.
 */

export const PORTFOLIO_ITEMS_QUERY = '*[_type == "portfolioItems"] | order(_updatedAt desc)';
export const PROFILE_QUERY = '*[_type == "profile"]';
export const QUOTE_BACKGROUND_QUERY = '*[_type == "quoteBackgroundImage"]';

/** Seconds a prerendered home page is served before it is regenerated in the background. */
export const HOME_REVALIDATE_SECONDS = 3600;
/** Shorter retry window when content was unavailable at build time. */
export const HOME_RETRY_SECONDS = 60;
/** Upper bound for a build-time or revalidation request, so a hung CMS cannot stall `next build`. */
const CONTENT_FETCH_TIMEOUT_MS = 10_000;

export interface HomeContent {
  readonly portfolioItems: ReadonlyArray<PortfolioItem>;
  readonly profileImage: SanityImage | null;
  readonly quoteBackgroundImage: SanityQuoteBackground | null;
}

/** Runs a GROQ query; implemented by the Sanity client in production and by fakes in tests. */
export type SanityQuery = <T>(query: string, signal: AbortSignal) => Promise<T>;

/** Why Next.js is running `getStaticProps` (mirrors `GetStaticPropsContext['revalidateReason']`). */
export type RevalidateReason = 'build' | 'stale' | 'on-demand';

export type HomeStaticProps = Readonly<{
  props: Readonly<{content: HomeContent | null}>;
  revalidate: number;
}>;

/**
 * Orders portfolio items newest first by their Sanity `_updatedAt` timestamp.
 *
 * @param items - Items in any order; not mutated.
 * @returns A new array sorted by `_updatedAt` descending.
 */
export const sortPortfolioItems = (items: ReadonlyArray<PortfolioItem>): PortfolioItem[] =>
  items.toSorted((a, b) => new Date(b._updatedAt).getTime() - new Date(a._updatedAt).getTime());

/**
 * Checks that a CMS document has the minimum shape the project card needs.
 *
 * @param value - A document returned by Sanity.
 * @returns Whether the document has a string title.
 */
const isPortfolioItem = (value: unknown): value is PortfolioItem =>
  typeof value === 'object' && value !== null && 'title' in value && typeof value.title === 'string';

/**
 * Fetches the projects and profile photo in parallel, bounded by a timeout.
 *
 * Both requests share one AbortController, so a failure or timeout of either
 * cancels the other instead of leaving it in flight.
 *
 * @param runQuery - Executes a GROQ query with an abort signal.
 * @param timeoutMs - Maximum time for both requests together.
 * @returns Sorted portfolio items and the first profile document, or `null` when none exists.
 * @throws When either request fails or the timeout elapses.
 */
export const fetchHomeContent = async (
  runQuery: SanityQuery,
  timeoutMs: number = CONTENT_FETCH_TIMEOUT_MS,
): Promise<HomeContent> => {
  const controller = new AbortController();
  const timer = setTimeout(
    () => controller.abort(new Error(`Sanity request timed out after ${timeoutMs} ms`)),
    timeoutMs,
  );

  try {
    const [items, profiles, quoteBackgrounds] = await Promise.all([
      runQuery<ReadonlyArray<unknown> | null>(PORTFOLIO_ITEMS_QUERY, controller.signal),
      runQuery<ReadonlyArray<SanityImage> | null>(PROFILE_QUERY, controller.signal),
      runQuery<ReadonlyArray<SanityQuoteBackground> | null>(QUOTE_BACKGROUND_QUERY, controller.signal),
    ]);

    return {
      portfolioItems: sortPortfolioItems((items ?? []).filter(isPortfolioItem)),
      profileImage: profiles?.[0] ?? null,
      quoteBackgroundImage: quoteBackgrounds?.[0] ?? null,
    };
  } finally {
    clearTimeout(timer);
    controller.abort();
  }
};

/**
 * Builds the home page's static props, deciding what happens when Sanity is unreachable.
 *
 * - At build time (e.g. CI with placeholder credentials) the page still builds:
 *   `content` is `null` and the browser fetches the content as before.
 * - During background regeneration the error is rethrown, so Next.js keeps
 *   serving the last successfully generated page instead of a degraded one.
 *
 * @param runQuery - Executes a GROQ query with an abort signal.
 * @param revalidateReason - Why Next.js invoked `getStaticProps`.
 * @param reportError - Receives the build-time failure so it stays visible in build logs.
 * @returns Props and revalidation interval for `getStaticProps`.
 * @throws When content cannot be fetched outside of a build.
 */
export const loadHomeStaticProps = async (
  runQuery: SanityQuery,
  revalidateReason: RevalidateReason | undefined,
  reportError: (message: string, error: unknown) => void,
): Promise<HomeStaticProps> => {
  try {
    const content = await fetchHomeContent(runQuery);

    return {props: {content}, revalidate: HOME_REVALIDATE_SECONDS};
  } catch (error) {
    if (revalidateReason !== 'build') {
      throw error;
    }

    reportError('[home] Sanity content unavailable at build time; the browser will fetch it instead.', error);

    return {props: {content: null}, revalidate: HOME_RETRY_SECONDS};
  }
};
