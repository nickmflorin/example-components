import { fileURLToPath } from 'node:url';

import { configDefaults, defineConfig } from 'vitest/config';
import { scopedCoverageInclude } from '@tooling/testing/coverage-scope';
import { NetworkGuardSetupFile } from '@tooling/testing/network-guard';
import { maxTestWorkers, TestWorkerPool } from '@tooling/testing/test-workers';

/**
 * Defines the pattern matching an istanbul coverage hint, capturing its opening
 * `istanbul ignore <kind>` token apart from the rest of the comment, however many lines the
 * explanation runs to.
 */
const CoverageHint =
  /(\/\*\s*istanbul\s+ignore\s+(?:if|else|next|file)\b)((?:(?!\*\/)[\s\S])*?\*\/)/g;

/**
 * Carries istanbul's ignore hints through Vite's oxc TypeScript transform.
 *
 * The oxc transform keeps only a legal comment, such as one carrying `@preserve`, and the coverage
 * provider instruments after that transform, so an unmarked hint never reaches istanbul and
 * silently does nothing. Even a marked hint can still be dropped where it sits inside an
 * expression or at an `else`, since oxc keeps one only before a statement or a class member.
 *
 * The marker goes on the hint's opening line, directly after the `istanbul ignore <kind>` token, so
 * the comment keeps its line count and the transform can return `map: null`. A hint sharing its
 * line with code shifts that code right by the marker's width, which only drifts the highlighting
 * of that line, because Istanbul counts statements and branches rather than columns.
 */
const preserveCoverageHints = () => ({
  enforce: 'pre' as const,
  name: 'preserve-coverage-hints',
  transform: (code: string, id: string) => {
    if (!/\.tsx?($|\?)/.test(id) || !code.includes('istanbul ignore')) {
      return null;
    }
    const preserved = code.replace(CoverageHint, (hint: string, opening: string, rest: string) =>
      hint.includes('@preserve') ? hint : `${opening} @preserve${rest}`,
    );
    return preserved === code ? null : { code: preserved, map: null };
  },
});

const DomSpecs = [
  'src/**/use-*.test.ts',
  'tests/**/use-*.test.ts',
  'src/components/navigation/tabs/tests/geometry.test.ts',
  'src/lib/http/tests/request-with-progress.test.ts',
  'src/lib/tests/theme/without-control-transitions.test.ts',
  'tests/components/floating/tooltip-controller.test.ts',
];

export default defineConfig({
  esbuild: { jsx: 'automatic' },
  plugins: [preserveCoverageHints()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    coverage: {
      // Content declarations are translation data; .d.ts files are type-only.
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/**/*.stories.tsx',
        'src/**/*.content.ts',
        'src/**/*.d.ts',
      ],
      include: scopedCoverageInclude(['src/**/*.{ts,tsx}'], import.meta.url),
      provider: 'istanbul',
      reporter: ['text'],
      skipFull: true,
      /* The whole package is held to 100% because the shared auth stack is security-sensitive. */
      thresholds: {
        branches: 100,
        functions: 100,
        lines: 100,
        statements: 100,
      },
    },
    globals: true,
    maxWorkers: maxTestWorkers(),
    pool: TestWorkerPool,
    projects: [
      {
        extends: true,
        test: {
          deps: {
            optimizer: {
              client: {
                enabled: true,
                include: [
                  '@radix-ui/react-slot',
                  '@testing-library/dom',
                  '@testing-library/jest-dom/vitest',
                  'luxon',
                  'react-dom',
                  'zod',
                ],
              },
            },
          },
          environment: 'jsdom',
          include: ['src/**/*.test.tsx', 'tests/**/*.test.tsx', ...DomSpecs],
          name: 'dom',
          setupFiles: [NetworkGuardSetupFile, './vitest.setup.ts', './vitest.dom.setup.ts'],
        },
      },
      {
        extends: true,
        test: {
          environment: 'node',
          exclude: [...configDefaults.exclude, ...DomSpecs],
          include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
          name: 'node',
          setupFiles: [NetworkGuardSetupFile, './vitest.setup.ts'],
        },
      },
    ],
  },
});
