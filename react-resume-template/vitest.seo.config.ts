import {defineConfig} from 'vitest/config';

/**
 * Production SEO regression suite (`pnpm test:seo`).
 *
 * Runs after `pnpm build`: the global setup starts `next start` on a free local
 * port, and the tests fetch pages, robots.txt and sitemaps from it. Kept out of
 * the default unit suite because it needs a build.
 */
export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: 'jsdom',
    include: ['src/seo/production/**/*.test.ts'],
    globalSetup: ['./src/seo/production/global-setup.ts'],
    testTimeout: 20_000,
    hookTimeout: 60_000,
  },
});
