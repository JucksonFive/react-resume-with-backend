/* eslint-env node */

/**
 * Sitemap and robots.txt generation (runs after `next build`).
 *
 * Crawl policy — search and model training are separate concerns:
 *
 * - Search engines and AI search crawlers are allowed through the `*` group:
 *   Googlebot (Google Search, AI Overviews, AI Mode), Bingbot (Bing, Copilot),
 *   OAI-SearchBot (ChatGPT search), PerplexityBot, Claude-SearchBot, Applebot,
 *   plus social preview bots that render the Open Graph image.
 * - Crawlers whose purpose is training generative AI foundation models are
 *   opted out with their own group. Per each vendor's documentation, these
 *   tokens are independent of the search crawlers above, so blocking them does
 *   not affect search visibility:
 *   - GPTBot: https://developers.openai.com/api/docs/bots
 *   - ClaudeBot: https://support.claude.com/en/articles/8896518
 *   - Google-Extended: https://developers.google.com/crawling/docs/google-extended
 *     ("doesn't impact a site's inclusion in Google Search nor is it used as a ranking signal")
 *   - Applebot-Extended (Apple), CCBot (Common Crawl), Bytespider (ByteDance),
 *     meta-externalagent (Meta): training-data collection.
 *
 * Under RFC 9309 a crawler obeys only the most specific group that names it,
 * so a training-crawler group never affects the `*` group.
 */

/** Must equal SITE_URL in src/seo/site.ts (enforced by src/seo/site.test.ts). */
const SITE_URL = 'https://www.jukkis.eu';

const AI_TRAINING_CRAWLERS = [
  'GPTBot',
  'ClaudeBot',
  'anthropic-ai',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
  'Bytespider',
  'meta-externalagent',
];

/** Routes that exist but must not be listed: error pages, API routes and the noindex placeholder. */
const NON_INDEXABLE_PATHS = ['/404', '/500', '/api/*', '/audioplayer'];

module.exports = {
  siteUrl: SITE_URL,
  exclude: NON_INDEXABLE_PATHS,
  transform: async (config, path) => ({
    loc: path,
    changefreq: config.changefreq,
    priority: path === '/' ? 1 : config.priority,
    lastmod: config.autoLastmod ? new Date().toISOString() : undefined,
  }),
  generateRobotsTxt: true,
  robotsTxtOptions: {
    policies: [{userAgent: '*', allow: '/'}, ...AI_TRAINING_CRAWLERS.map(userAgent => ({userAgent, disallow: '/'}))],
  },
};
