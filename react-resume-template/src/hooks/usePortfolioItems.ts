import {useCallback, useEffect, useState} from 'react';

import {client} from '../client';
import {PortfolioItem} from '../data/dataDef';
import {PORTFOLIO_ITEMS_QUERY, sortPortfolioItems} from '../lib/homeContent';

interface UsePortfolioItemsResult {
  data: ReadonlyArray<PortfolioItem>;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
}

/**
 * Provides the portfolio items shown in the Projects section.
 *
 * When the page was prerendered with items, they are used as-is and no request
 * is made on mount, so the server-rendered cards stay in place. Without
 * prerendered items (e.g. Sanity was unreachable at build time) the items are
 * fetched in the browser. `refetch` always triggers a fresh request.
 *
 * @param initialItems - Items prerendered by `getStaticProps`; `undefined` when unavailable.
 * @returns The items, loading and error state, and a `refetch` callback.
 */
const usePortfolioItems = (initialItems?: ReadonlyArray<PortfolioItem>): UsePortfolioItemsResult => {
  const hasInitialItems = initialItems !== undefined;
  const [data, setData] = useState<ReadonlyArray<PortfolioItem>>(initialItems ?? []);
  const [isLoading, setIsLoading] = useState(!hasInitialItems);
  const [error, setError] = useState<Error | null>(null);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    const isPrerenderedMount = hasInitialItems && nonce === 0;
    if (isPrerenderedMount) {
      return;
    }

    let cancelled = false;

    client
      .fetch<PortfolioItem[]>(PORTFOLIO_ITEMS_QUERY)
      .then(result => {
        if (cancelled) return;
        setData(sortPortfolioItems(result));
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err : new Error('Failed to load portfolio items'));
      })
      .finally(() => {
        if (cancelled) return;
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [hasInitialItems, nonce]);

  // Reset in the event handler rather than the effect: the initial state already
  // matches a fresh request, so only a refetch needs to re-enter the loading state.
  const refetch = useCallback((): void => {
    setIsLoading(true);
    setError(null);
    setNonce(n => n + 1);
  }, []);

  return {data, isLoading, error, refetch};
};

export default usePortfolioItems;
