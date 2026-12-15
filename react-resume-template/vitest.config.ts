import react from '@vitejs/plugin-react';
import {configDefaults, defineConfig} from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    // Needs a production build and a running server; run with `pnpm test:seo`.
    exclude: [...configDefaults.exclude, 'src/seo/production/**'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      reportsDirectory: './coverage',
      all: false,
      // Only enforce coverage on the modules that have tests. As the suite
      // grows, add more globs here (or widen to `src/**`) and the 80% gate
      // applies to them automatically.
      include: [
        'src/functions/**',
        'src/lib/**',
        'src/seo/*.ts',
        'src/hooks/useInterval.ts',
        'src/hooks/usePrefersReducedMotion.ts',
        'src/hooks/useWindow.ts',
        'src/hooks/useDetectOutsideClick.ts',
        'src/hooks/usePortfolioItems.ts',
        'src/hooks/useProfileImage.ts',
        'src/hooks/useNavObserver.tsx',
        'src/components/Sections/About.tsx',
        'src/components/motion/ForestLoop.tsx',
        'src/components/Sections/Expertise/{index,Skills,KalmaGallery}.tsx',
        'src/components/Sections/Projects/{index,ProjectCard}.tsx',
        'src/components/Sections/Testimonials.tsx',
      ],
      thresholds: {
        statements: 80,
        branches: 80,
        functions: 80,
        lines: 80,
      },
    },
  },
});
