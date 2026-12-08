import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';

import {describe, expect, it} from 'vitest';

import {profile, profileSameAs} from '../data/profile';
import {audioPlayerPageMeta, homePageMeta, notFoundPageMeta, ROBOTS_INDEX, ROBOTS_NOINDEX} from './metadata';
import {SITE_URL, toAbsoluteUrl} from './site';

const projectRoot = resolve(__dirname, '../..');
const sitemapConfig = createRequire(import.meta.url)(resolve(projectRoot, 'next-sitemap.config.js')) as {
  siteUrl: string;
};

describe('toAbsoluteUrl', () => {
  it.each([
    ['/', 'https://www.jukkis.eu/'],
    ['/api/og?v=3', 'https://www.jukkis.eu/api/og?v=3'],
  ])('resolves %s against the canonical origin', (path, expected) => {
    expect(toAbsoluteUrl(path)).toBe(expected);
  });
});

describe('canonical origin', () => {
  it('is HTTPS on the www host', () => {
    const url = new URL(SITE_URL);

    expect(url.protocol).toBe('https:');
    expect(url.hostname).toBe('www.jukkis.eu');
  });

  it('is the same origin next-sitemap uses for the sitemap and robots.txt', () => {
    expect(new URL(sitemapConfig.siteUrl).origin).toBe(new URL(SITE_URL).origin);
  });
});

describe('page metadata', () => {
  it('gives the home page a title short enough to display untruncated', () => {
    expect(homePageMeta.title.length).toBeGreaterThanOrEqual(30);
    expect(homePageMeta.title.length).toBeLessThanOrEqual(60);
    expect(homePageMeta.title).toContain(profile.name);
  });

  it('gives the home page a description of snippet length', () => {
    expect(homePageMeta.description.length).toBeGreaterThanOrEqual(70);
    expect(homePageMeta.description.length).toBeLessThanOrEqual(160);
  });

  it('makes the home page indexable with a canonical URL and an absolute OG image', () => {
    expect(homePageMeta.robots).toBe(ROBOTS_INDEX);
    expect(homePageMeta.canonicalPath).toBe('/');
    expect(homePageMeta.openGraphImage?.url).toMatch(/^https:\/\/www\.jukkis\.eu\//);
  });

  it.each([
    ['404', notFoundPageMeta],
    ['audio player placeholder', audioPlayerPageMeta],
  ])('keeps the %s page out of the index without a competing canonical', (_name, meta) => {
    expect(meta.robots).toBe(ROBOTS_NOINDEX);
    expect(meta.canonicalPath).toBeUndefined();
  });
});

describe('llms.txt', () => {
  const llmsTxt = readFileSync(resolve(projectRoot, 'public/llms.txt'), 'utf-8');

  it.each([profile.name, profile.email, SITE_URL, ...profileSameAs])('states the current identity fact %s', fact => {
    expect(llmsTxt).toContain(fact);
  });

  it('no longer references the retired GitHub account', () => {
    expect(llmsTxt).not.toContain('Hizaguru');
  });
});
