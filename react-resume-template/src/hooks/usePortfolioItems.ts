import {useCallback, useEffect, useState} from 'react';

import {client} from '../client';
import {PortfolioItem} from '../data/dataDef';

interface UsePortfolioItemsResult {
  data: PortfolioItem[];
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
}

const sortPortfolioItems = (items: PortfolioItem[]): PortfolioItem[] =>
  [...items].sort((a, b) => new Date(b._updatedAt).getTime() - new Date(a._updatedAt).getTime());

const usePortfolioItems = (): UsePortfolioItemsResult => {
  const [data, setData] = useState<PortfolioItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let cancelled = false;

    client
      .fetch<PortfolioItem[]>('*[_type == "portfolioItems"] | order(_updatedAt desc)')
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
  }, [nonce]);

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
