import {beforeAll, describe, expect, inject, it} from 'vitest';

import {isPathAllowed, parseRobotsTxt, type RobotsTxt} from './robots';

/**
 * SEO regression tests against the production build served by `next start`.
 *
 * They check what crawlers receive in the initial HTML, without executing
 * JavaScript, and that structured data agrees with visible content. Expected
 * values are written out here rather than imported from the SEO modules.
 */

const CANONICAL_HOME = 'https://www.jukkis.eu/';
const baseUrl = inject('baseUrl');

type JsonObject = Readonly<Record<string, unknown>>;

const request = (path: string): Promise<Response> => fetch(new URL(path, baseUrl), {redirect: 'manual'});

const parseHtml = (html: string): Document => new DOMParser().parseFromString(html, 'text/html');

const metaContent = (document: Document, selector: string): string | null =>
  document.querySelector(selector)?.getAttribute('content') ?? null;

/** Text a non-rendering crawler extracts: everything except scripts and styles. */
const crawlableText = (document: Document): string => {
  const body = document.body.cloneNode(true) as HTMLElement;
  body.querySelectorAll('script, style, noscript').forEach(element => element.remove());

  return (body.textContent ?? '').replace(/\s+/g, ' ');
};

const isObject = (value: unknown): value is JsonObject => typeof value === 'object' && value !== null;

const asArray = (value: unknown): ReadonlyArray<unknown> => (Array.isArray(value) ? value : [value]);

const collectReferences = (value: unknown): ReadonlyArray<string> => {
  if (Array.isArray(value)) {
    return value.flatMap(collectReferences);
  }
  if (!isObject(value)) {
    return [];
  }
  const keys = Object.keys(value);
  const ownReference = keys.length === 1 && typeof value['@id'] === 'string' ? [value['@id']] : [];

  return [...ownReference, ...Object.values(value).flatMap(collectReferences)];
};

describe('home page initial HTML', () => {
  let response: Response;
  let document: Document;
  let text: string;
  let graph: ReadonlyArray<JsonObject>;

  const nodeOfType = (type: string): JsonObject => {
    const node = graph.find(candidate => candidate['@type'] === type);
    if (node === undefined) {
      throw new Error(`JSON-LD has no ${type} node`);
    }

    return node;
  };

  beforeAll(async () => {
    response = await request('/');
    document = parseHtml(await response.text());
    text = crawlableText(document);
    const scripts = [...document.querySelectorAll('script[type="application/ld+json"]')];
    const parsed: unknown = JSON.parse(scripts[0]?.textContent ?? 'null');
    graph = isObject(parsed) && Array.isArray(parsed['@graph']) ? parsed['@graph'].filter(isObject) : [];
  });

  it('is served as HTML with status 200 and no noindex header', () => {
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toMatch(/^text\/html/);
    expect(response.headers.get('x-robots-tag') ?? '').not.toMatch(/noindex|none/i);
  });

  it('declares English and a single character set', () => {
    expect(document.documentElement.lang).toBe('en');
    expect(document.querySelectorAll('meta[charset]')).toHaveLength(1);
  });

  it('has one descriptive title and a snippet-length description', () => {
    const titles = document.querySelectorAll('title');
    const title = titles[0]?.textContent ?? '';
    const description = metaContent(document, 'meta[name="description"]') ?? '';

    expect(titles).toHaveLength(1);
    expect(title).toContain('Jukka-Pekka Lappalainen');
    expect(title).toContain('Full-Stack Developer');
    expect(title.length).toBeLessThanOrEqual(60);
    expect(description.length).toBeGreaterThanOrEqual(70);
    expect(description.length).toBeLessThanOrEqual(160);
  });

  it('is indexable', () => {
    expect(metaContent(document, 'meta[name="robots"]')).not.toMatch(/noindex|none/i);
  });

  it('points canonical and og:url at the canonical home URL', () => {
    const canonicals = document.querySelectorAll('link[rel="canonical"]');

    expect(canonicals).toHaveLength(1);
    expect(canonicals[0]?.getAttribute('href')).toBe(CANONICAL_HOME);
    expect(metaContent(document, 'meta[property="og:url"]')).toBe(CANONICAL_HOME);
  });

  it('provides complete social sharing metadata with an absolute image URL', () => {
    expect(metaContent(document, 'meta[property="og:title"]')).toBeTruthy();
    expect(metaContent(document, 'meta[property="og:description"]')).toBeTruthy();
    expect(metaContent(document, 'meta[property="og:image"]')).toMatch(/^https:\/\/www\.jukkis\.eu\//);
    expect(metaContent(document, 'meta[property="og:image:alt"]')).toBeTruthy();
    expect(metaContent(document, 'meta[name="twitter:card"]')).toBe('summary_large_image');
  });

  it('has exactly one h1 stating name, role and country', () => {
    const headings = document.querySelectorAll('h1');
    const h1 = (headings[0]?.textContent ?? '').replace(/\s+/g, ' ');

    expect(headings).toHaveLength(1);
    expect(h1).toContain('Jukka-Pekka Lappalainen');
    expect(h1).toContain('Full-Stack Developer');
    expect(h1).toContain('Finland');
  });

  it('never skips a heading level', () => {
    const levels = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].map(heading => Number(heading.tagName[1]));

    levels.slice(1).forEach((level, index) => {
      expect(level, `h${levels[index]} followed by h${level}`).toBeLessThanOrEqual((levels[index] ?? 1) + 1);
    });
  });

  it('includes the about text, skills and contact details without JavaScript', () => {
    expect(text).toContain('full-stack developer based in Nurmijärvi, Finland');
    ['TypeScript', 'React', 'Java', 'Spring Boot', 'Python', 'Node.js', 'AWS', 'Playwright'].forEach(skill =>
      expect(text).toContain(skill),
    );
    expect(document.querySelector('a[href="mailto:jukka-pekka.lappalainen@outlook.com"]')).not.toBeNull();
    expect(text).toMatch(/freelance/i);
  });

  it('server-renders the real impact metrics, not the count-up starting value', () => {
    const metrics = [...document.querySelectorAll('#expertise dl > div')].map(metric => ({
      value: metric.querySelector('dd')?.textContent?.trim() ?? '',
      label: metric.querySelector('dt')?.textContent?.trim() ?? '',
    }));
    const yearsMetric = metrics.find(metric => metric.label === 'Years shipping software');
    const yearsInIntro = /my (\d+) years of shipping software/.exec(text)?.[1];

    expect(metrics.length).toBeGreaterThan(0);
    metrics.forEach(metric => expect(metric.value, metric.label).not.toMatch(/^0\+?$/));
    expect(yearsMetric?.value).toBe(yearsInIntro);
  });

  it('gives every image an alt attribute', () => {
    const imagesWithoutAlt = [...document.querySelectorAll('img:not([alt])')].map(image => image.outerHTML);

    expect(imagesWithoutAlt).toEqual([]);
  });

  it('links only to in-page fragments that exist', () => {
    const fragments = [...document.querySelectorAll('a[href^="#"], a[href^="/#"]')].map(
      link => link.getAttribute('href')?.split('#')[1] ?? '',
    );

    expect(fragments.length).toBeGreaterThan(0);
    fragments.forEach(id => expect(document.getElementById(id), `#${id}`).not.toBeNull());
  });

  it('no longer carries retired or unverified identity claims', () => {
    const html = document.documentElement.outerHTML;

    expect(html).not.toContain('Hizaguru');
    expect(html).not.toContain('Self-employed');
  });

  describe('structured data', () => {
    it('is a single JSON-LD graph whose @id references all resolve', () => {
      const ids = new Set(graph.map(node => node['@id']));

      expect(document.querySelectorAll('script[type="application/ld+json"]')).toHaveLength(1);
      expect(ids.size).toBe(graph.length);
      graph
        .flatMap(node =>
          Object.entries(node)
            .filter(([key]) => key !== '@id')
            .flatMap(([, value]) => collectReferences(value)),
        )
        .forEach(reference => expect(ids).toContain(reference));
    });

    it('describes this page as the profile of the Person', () => {
      const person = nodeOfType('Person');

      expect(nodeOfType('ProfilePage').mainEntity).toEqual({'@id': person['@id']});
      expect(nodeOfType('WebSite').url).toBe(CANONICAL_HOME);
      expect(person.url).toBe(CANONICAL_HOME);
    });

    it('only states Person facts that are visible on the page', () => {
      const person = nodeOfType('Person');
      const lowerText = text.toLowerCase();
      const knowsAbout = asArray(person.knowsAbout).map(String);
      const services = asArray(person.makesOffer)
        .filter(isObject)
        .map(offer => (isObject(offer.itemOffered) ? String(offer.itemOffered.name) : ''));

      expect(text).toContain(String(person.name));
      expect(lowerText).toContain(String(person.jobTitle).toLowerCase());
      expect(text).toContain(String(person.description));
      expect(document.querySelector(`a[href="${String(person.email)}"]`)).not.toBeNull();
      asArray(person.sameAs).forEach(url => expect(document.querySelector(`a[href="${String(url)}"]`)).not.toBeNull());
      expect(knowsAbout.length).toBeGreaterThan(0);
      knowsAbout.forEach(topic => expect(lowerText, topic).toContain(topic.toLowerCase()));
      expect(services.length).toBeGreaterThan(0);
      services.forEach(service => expect(lowerText, service).toContain(service.toLowerCase()));
    });

    it('has a visible project card for every project it describes', () => {
      const projectNames = graph
        .filter(node => node['@type'] === 'CreativeWork' || node['@type'] === 'SoftwareSourceCode')
        .map(node => String(node.name));
      const cardTitles = [...document.querySelectorAll('#projects h3')].map(heading => heading.textContent);

      expect(cardTitles).toEqual(projectNames);
    });
  });
});

describe('robots.txt', () => {
  let response: Response;
  let robots: RobotsTxt;

  beforeAll(async () => {
    response = await request('/robots.txt');
    robots = parseRobotsTxt(await response.text());
  });

  it('is served as plain text', () => {
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toMatch(/^text\/plain/);
  });

  it.each([
    'Googlebot',
    'Bingbot',
    'OAI-SearchBot',
    'ChatGPT-User',
    'PerplexityBot',
    'Perplexity-User',
    'Claude-SearchBot',
    'Claude-User',
    'Applebot',
    'DuckDuckBot',
  ])('lets the search crawler or user-triggered fetcher %s crawl the site', userAgent => {
    expect(isPathAllowed(robots, userAgent, '/')).toBe(true);
  });

  it.each(['facebookexternalhit', 'LinkedInBot', 'Twitterbot'])(
    'lets the link preview bot %s fetch the OG image',
    bot => {
      expect(isPathAllowed(robots, bot, '/api/og')).toBe(true);
    },
  );

  it.each(['GPTBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'Bytespider'])(
    'opts out of the AI training crawler %s',
    userAgent => {
      expect(isPathAllowed(robots, userAgent, '/')).toBe(false);
    },
  );

  it('advertises the absolute sitemap URL', () => {
    expect(robots.sitemaps).toEqual(['https://www.jukkis.eu/sitemap.xml']);
  });
});

describe('sitemap', () => {
  const locsOf = async (path: string): Promise<ReadonlyArray<string>> => {
    const response = await request(path);
    expect(response.status, path).toBe(200);
    const xml = new DOMParser().parseFromString(await response.text(), 'application/xml');

    return [...xml.getElementsByTagName('loc')].map(loc => loc.textContent?.trim() ?? '');
  };

  let pageUrls: ReadonlyArray<string>;

  beforeAll(async () => {
    const childSitemaps = await locsOf('/sitemap.xml');
    const nested = await Promise.all(childSitemaps.map(url => locsOf(new URL(url).pathname)));
    pageUrls = nested.flat();
  });

  it('lists the home page', () => {
    expect(pageUrls.map(url => new URL(url).href)).toContain(CANONICAL_HOME);
  });

  it('lists only indexable, canonical URLs on the canonical origin', async () => {
    for (const url of pageUrls) {
      const location = new URL(url);
      expect(location.origin).toBe('https://www.jukkis.eu');

      const response = await request(location.pathname);
      const document = parseHtml(await response.text());

      expect(response.status, url).toBe(200);
      expect(metaContent(document, 'meta[name="robots"]') ?? '', url).not.toMatch(/noindex|none/i);
      expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href'), url).toBe(location.href);
    }
  });

  it('leaves out error pages, API routes and the placeholder page', () => {
    const paths = pageUrls.map(url => new URL(url).pathname);

    paths.forEach(path => expect(path).not.toMatch(/^\/(404|500|api\/|audioplayer)/));
  });
});

describe('non-indexable pages', () => {
  it('serves the audio player placeholder with noindex and no canonical', async () => {
    const response = await request('/audioplayer');
    const document = parseHtml(await response.text());

    expect(response.status).toBe(200);
    expect(metaContent(document, 'meta[name="robots"]')).toMatch(/noindex/);
    expect(document.querySelector('link[rel="canonical"]')).toBeNull();
  });

  it('answers unknown URLs with a real 404 and noindex', async () => {
    const response = await request('/this-page-does-not-exist');
    const document = parseHtml(await response.text());

    expect(response.status).toBe(404);
    expect(metaContent(document, 'meta[name="robots"]')).toMatch(/noindex/);
  });
});
