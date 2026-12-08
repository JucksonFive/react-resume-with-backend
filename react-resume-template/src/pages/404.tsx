import Link from 'next/link';
import {FC} from 'react';

import Page from '../components/Layout/Page';
import {notFoundPageMeta} from '../seo/metadata';

/**
 * Custom 404 page. Served with HTTP 404 and `noindex`, linking back to the home page.
 *
 * @returns The not-found page.
 */
const NotFound: FC = () => {
  return (
    <Page meta={notFoundPageMeta}>
      <div className="flex min-h-screen flex-col items-center justify-center bg-neutral-900 px-4 text-center">
        <h1 className="mb-4 text-7xl font-bold text-white">404</h1>
        <p className="mb-8 text-xl text-gray-400">The page you&apos;re looking for doesn&apos;t exist.</p>
        <Link
          href="/"
          className="rounded-full border-2 border-white px-6 py-3 text-base font-medium text-white transition-colors hover:bg-white hover:text-neutral-900">
          Back to Home
        </Link>
      </div>
    </Page>
  );
};

export default NotFound;
