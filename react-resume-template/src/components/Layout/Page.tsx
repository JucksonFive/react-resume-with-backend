import Head from 'next/head';
import {memo, type ReactElement, type ReactNode} from 'react';

import {profile} from '../../data/profile';
import {type JsonLdGraph, serializeJsonLd} from '../../seo/jsonLd';
import type {PageMeta} from '../../seo/metadata';
import {OPEN_GRAPH_LOCALE, SITE_NAME, toAbsoluteUrl} from '../../seo/site';

type PageProps = Readonly<{
  meta: PageMeta;
  structuredData?: JsonLdGraph;
  children: ReactNode;
}>;

/**
 * Page shell that renders all `<head>` metadata from one `PageMeta` object.
 *
 * Indexable pages get a canonical URL plus Open Graph and Twitter tags pointing
 * at it; `noindex` pages (no `canonicalPath`) get neither, so they never compete
 * with the canonical page. JSON-LD is serialized with script-safe escaping.
 *
 * @param props - Page metadata, optional JSON-LD graph and the page content.
 * @returns The head tags followed by the page content.
 */
const Page = memo(({meta, structuredData, children}: PageProps): ReactElement => {
  const {title, description, robots, canonicalPath, openGraphImage} = meta;
  const canonicalUrl = canonicalPath === undefined ? undefined : toAbsoluteUrl(canonicalPath);

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta content={description} name="description" />
        <meta content="width=device-width, initial-scale=1, viewport-fit=cover" name="viewport" />
        <meta content={profile.name} name="author" />
        <meta content={robots} name="robots" />
        <meta content="#515455" name="theme-color" />

        {canonicalUrl ? (
          <>
            <link href={canonicalUrl} rel="canonical" />

            <meta content="website" property="og:type" />
            <meta content={canonicalUrl} property="og:url" />
            <meta content={title} property="og:title" />
            <meta content={description} property="og:description" />
            <meta content={SITE_NAME} property="og:site_name" />
            <meta content={OPEN_GRAPH_LOCALE} property="og:locale" />

            <meta content="summary_large_image" name="twitter:card" />
            <meta content={title} name="twitter:title" />
            <meta content={description} name="twitter:description" />
          </>
        ) : null}

        {canonicalUrl && openGraphImage ? (
          <>
            <meta content={openGraphImage.url} property="og:image" />
            <meta content={String(openGraphImage.width)} property="og:image:width" />
            <meta content={String(openGraphImage.height)} property="og:image:height" />
            <meta content={openGraphImage.alt} property="og:image:alt" />
            <meta content={openGraphImage.url} name="twitter:image" />
            <meta content={openGraphImage.alt} name="twitter:image:alt" />
          </>
        ) : null}

        <link href="/images/tabs.png" rel="icon" sizes="512x512" type="image/png" />
        <link href="/images/tabs.png" rel="apple-touch-icon" />
        <link href="/site.webmanifest" key="siteManifest" rel="manifest" />

        {structuredData ? (
          <script dangerouslySetInnerHTML={{__html: serializeJsonLd(structuredData)}} type="application/ld+json" />
        ) : null}
      </Head>
      {children}
    </>
  );
});

Page.displayName = 'Page';
export default Page;
