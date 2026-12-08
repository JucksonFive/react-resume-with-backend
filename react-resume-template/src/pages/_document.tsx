import {Head, Html, Main, NextScript} from 'next/document';
import type {ReactElement} from 'react';

import {profile} from '../data/profile';
import {SITE_LANGUAGE} from '../seo/site';

// next/document <Head /> vs next/head <Head />
//
// next/document Head is rendered once on the server. This is different from next/head which will
// rebuild the next/head fields each time it's called, and won't overwrite next/document's Head.
// Page-specific metadata lives in src/seo/metadata.ts and is rendered by components/Layout/Page.tsx.

// framer-motion server-renders scroll-reveal content with an inline `opacity:0`
// starting state. Without JavaScript that state never animates, so reveal the
// real server-rendered content instead (no duplicate fallback copy needed).
const NO_SCRIPT_REVEAL_CSS = '[style*="opacity:0"]{opacity:1!important;transform:none!important}';

/**
 * Custom document: sets the language and adds resource hints shared by every page.
 *
 * @returns The HTML document shell.
 */
const Document = (): ReactElement => (
  <Html lang={SITE_LANGUAGE}>
    <Head>
      {/* google translate breaks react:
          - https://github.com/facebook/react/issues/11538
          - https://bugs.chromium.org/p/chromium/issues/detail?id=872770 */}
      <meta content="notranslate" name="google" />

      {/* Project and profile images are served from the Sanity CDN. */}
      <link href="https://cdn.sanity.io" rel="preconnect" />
      <link href="https://cdn.sanity.io" rel="dns-prefetch" />
      <link href="https://www.jukkis.eu/" hrefLang="en" rel="alternate" />
      <link href="https://www.jukkis.eu/" hrefLang="x-default" rel="alternate" />

      <noscript>
        <style dangerouslySetInnerHTML={{__html: NO_SCRIPT_REVEAL_CSS}} />
      </noscript>
    </Head>
    <body className="bg-black">
      <Main />
      <noscript>
        <div>
          <p>
            <strong>
              {profile.name} — {profile.jobTitle}
            </strong>
          </p>
          <p>{profile.summary}</p>
        </div>
      </noscript>
      <NextScript />
    </body>
  </Html>
);

export default Document;
