import {useEffect, useState} from 'react';

import {client} from '../client';
import {SanityImage} from '../data/dataDef';
import {PROFILE_QUERY} from '../lib/homeContent';

interface UseProfileImageResult {
  image: SanityImage | null;
  isLoading: boolean;
  error: Error | null;
}

/**
 * Provides the profile photo shown on the About section's polaroid sticker.
 *
 * A prerendered value (including `null`, meaning "no profile document") is used
 * as-is without a request. Only when nothing was prerendered (`undefined`) is
 * the photo fetched in the browser.
 *
 * @param initialImage - Photo prerendered by `getStaticProps`; `undefined` when unavailable.
 * @returns The photo, loading and error state.
 */
const useProfileImage = (initialImage?: SanityImage | null): UseProfileImageResult => {
  const hasInitialImage = initialImage !== undefined;
  const [image, setImage] = useState<SanityImage | null>(initialImage ?? null);
  const [isLoading, setIsLoading] = useState<boolean>(!hasInitialImage);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (hasInitialImage) {
      return;
    }

    let cancelled = false;
    client
      .fetch<SanityImage[]>(PROFILE_QUERY)
      .then(data => {
        if (cancelled) return;
        setImage(data?.[0] ?? null);
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err : new Error('Failed to load profile image'));
        setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [hasInitialImage]);

  return {image, isLoading, error};
};

export default useProfileImage;
