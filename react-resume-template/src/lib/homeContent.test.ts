import {afterEach, describe, expect, it, vi} from 'vitest';

import type {PortfolioItem, SanityImage, SanityQuoteBackground} from '../data/dataDef';
import {
  fetchHomeContent,
  HOME_RETRY_SECONDS,
  HOME_REVALIDATE_SECONDS,
  loadHomeStaticProps,
  PORTFOLIO_ITEMS_QUERY,
  PROFILE_QUERY,
  QUOTE_BACKGROUND_QUERY,
  type SanityQuery,
} from './homeContent';

const portfolioItem = (title: string, updatedAt: string): PortfolioItem => ({
  title,
  description: '',
  imgUrl: '',
  modalTitle: title,
  _updatedAt: updatedAt,
});

const profileImage: SanityImage = {
  _id: 'profile',
  _createdAt: '2024-01-01T00:00:00Z',
  name: 'Profile',
  imgUrl: {asset: {url: 'https://cdn.sanity.io/images/p/me.jpg'}},
};

const quoteBackground: SanityQuoteBackground = {
  _id: 'quoteBackground',
  name: 'quoteBackgroundImage',
  quoteBackground: {asset: {url: 'https://cdn.sanity.io/images/p/bg.jpg'}},
};

/** A fake Sanity query that answers each GROQ query from a lookup table. */
const queryReturning =
  (responses: Readonly<Record<string, unknown>>): SanityQuery =>
  <T>(query: string) =>
    Promise.resolve(responses[query] as T);

const neverSettlingQuery: SanityQuery = <T>(_query: string, signal: AbortSignal) =>
  new Promise<T>((_resolve, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason));
  });

afterEach(() => {
  vi.useRealTimers();
});

describe('fetchHomeContent', () => {
  it('returns projects newest first and the first profile photo', async () => {
    const content = await fetchHomeContent(
      queryReturning({
        [PORTFOLIO_ITEMS_QUERY]: [
          portfolioItem('older', '2024-01-01T00:00:00Z'),
          portfolioItem('newest', '2026-01-01T00:00:00Z'),
          portfolioItem('middle', '2025-01-01T00:00:00Z'),
        ],
        [PROFILE_QUERY]: [profileImage, {...profileImage, _id: 'second'}],
        [QUOTE_BACKGROUND_QUERY]: [quoteBackground],
      }),
    );

    expect(content.portfolioItems.map(item => item.title)).toEqual(['newest', 'middle', 'older']);
    expect(content.profileImage).toEqual(profileImage);
    expect(content.quoteBackgroundImage).toEqual(quoteBackground);
  });

  it('skips CMS documents that have no title', async () => {
    const content = await fetchHomeContent(
      queryReturning({
        [PORTFOLIO_ITEMS_QUERY]: [
          {_updatedAt: '2026-01-01T00:00:00Z'},
          null,
          portfolioItem('kept', '2026-01-01T00:00:00Z'),
        ],
        [PROFILE_QUERY]: [],
      }),
    );

    expect(content.portfolioItems.map(item => item.title)).toEqual(['kept']);
  });

  it('treats missing result sets as empty content rather than an error', async () => {
    const content = await fetchHomeContent(
      queryReturning({[PORTFOLIO_ITEMS_QUERY]: null, [PROFILE_QUERY]: null, [QUOTE_BACKGROUND_QUERY]: null}),
    );

    expect(content).toEqual({portfolioItems: [], profileImage: null, quoteBackgroundImage: null});
  });

  it('rejects with a timeout error when Sanity does not answer in time', async () => {
    vi.useFakeTimers();
    const pending = fetchHomeContent(neverSettlingQuery, 5_000);
    const assertion = expect(pending).rejects.toThrow('Sanity request timed out after 5000 ms');

    await vi.advanceTimersByTimeAsync(5_000);
    await assertion;
  });

  it('cancels the other request when one fails', async () => {
    const signals: AbortSignal[] = [];
    const runQuery: SanityQuery = <T>(query: string, signal: AbortSignal) => {
      signals.push(signal);

      return query === PROFILE_QUERY
        ? Promise.reject(new Error('profile failed'))
        : neverSettlingQuery<T>(query, signal);
    };

    await expect(fetchHomeContent(runQuery)).rejects.toThrow('profile failed');
    expect(signals).toHaveLength(3);
    signals.forEach(signal => expect(signal.aborted).toBe(true));
  });
});

describe('loadHomeStaticProps', () => {
  const failingQuery: SanityQuery = () => Promise.reject(new Error('Sanity unreachable'));

  it('prerenders the content and regenerates it hourly', async () => {
    const result = await loadHomeStaticProps(
      queryReturning({
        [PORTFOLIO_ITEMS_QUERY]: [],
        [PROFILE_QUERY]: [profileImage],
        [QUOTE_BACKGROUND_QUERY]: [quoteBackground],
      }),
      'build',
      vi.fn(),
    );

    expect(result).toEqual({
      props: {content: {portfolioItems: [], profileImage, quoteBackgroundImage: quoteBackground}},
      revalidate: HOME_REVALIDATE_SECONDS,
    });
  });

  it('still builds when Sanity is unreachable at build time, deferring content to the browser', async () => {
    const reportError = vi.fn();

    const result = await loadHomeStaticProps(failingQuery, 'build', reportError);

    expect(result).toEqual({props: {content: null}, revalidate: HOME_RETRY_SECONDS});
    expect(reportError).toHaveBeenCalledWith(expect.stringContaining('unavailable at build time'), expect.any(Error));
  });

  it.each(['stale', 'on-demand'] as const)(
    'rethrows during %s regeneration so the last good page keeps being served',
    async reason => {
      const reportError = vi.fn();

      await expect(loadHomeStaticProps(failingQuery, reason, reportError)).rejects.toThrow('Sanity unreachable');
      expect(reportError).not.toHaveBeenCalled();
    },
  );
});
