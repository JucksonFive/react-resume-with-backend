import {defineConfig, globalIgnores} from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';
import prettier from 'eslint-config-prettier/flat';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import simpleImportSort from 'eslint-plugin-simple-import-sort';

/**
 * Lint rules for the portfolio site. Conventions are documented in
 * `CONVENTIONS.md`; every rule below enforces one of them.
 */
export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  {
    // `eslint-config-next` registers the jsx-a11y plugin but enables only a
    // few of its rules; the full recommended set backs the WCAG requirement.
    files: ['**/*.{js,jsx,mjs,ts,tsx}'],
    rules: jsxA11y.flatConfigs.recommended.rules,
  },
  {
    files: ['**/*.{js,jsx,mjs,ts,tsx}'],
    plugins: {'simple-import-sort': simpleImportSort},
    rules: {
      eqeqeq: ['error', 'always'],
      'no-console': ['error', {allow: ['warn', 'error']}],
      'no-var': 'error',
      'prefer-const': 'error',
      'simple-import-sort/exports': 'error',
      'simple-import-sort/imports': 'error',
    },
  },
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/consistent-type-assertions': [
        'error',
        {assertionStyle: 'as', objectLiteralTypeAssertions: 'never'},
      ],
      '@typescript-eslint/explicit-module-boundary-types': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
    },
  },
  {
    // CommonJS config files consumed by Next.js, PostCSS, Tailwind and next-sitemap.
    files: ['*.config.js'],
    rules: {'@typescript-eslint/no-require-imports': 'off'},
  },
  prettier,
  globalIgnores(['.next/**', '.remember/**', 'out/**', 'build/**', 'coverage/**', 'next-env.d.ts', 'public/**']),
]);
