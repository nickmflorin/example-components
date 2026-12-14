import type { Logger } from './types';

declare const process: { readonly env: { readonly NODE_ENV?: string } };

/**
 * Defines whether the surrounding bundle is a production build for the browser, which is the one
 * condition under which {@link logger} emits nothing.
 *
 * A server's output is its log, so a production server bundle keeps writing. Vite substitutes
 * `import.meta.env.SSR` at build time as well, so the browser bundle still folds the guard to a
 * constant.
 */
const IsSilenced = process.env.NODE_ENV === 'production' && !import.meta.env.SSR;

/**
 * Defines the package's single point for surfacing information to a developer, mirroring
 * {@link console} and nothing else.
 *
 * The logger is a centralization point rather than a logging framework. This workspace is a library
 * rather than an application, so it has no logger of its own to reach for and no business choosing
 * a transport on a consumer's behalf; what it can do is give every module one place to report
 * through, which is what keeps the `no-console` disables in this file and nowhere else in the
 * package.
 *
 * Nothing is emitted from a production browser bundle. A library writing to the console of an
 * application it does not own is noise, and the guard is a `process.env.NODE_ENV` comparison
 * precisely so a bundler folds it to a constant and drops the call from the minified output.
 */
export const logger: Pick<typeof console, keyof Logger> = {
  debug: (...args) => {
    if (!IsSilenced) {
      /* eslint-disable-next-line no-console -- This module is the package's one sanctioned caller
         of the console; every other module reports through it rather than disabling the rule
         again. */
      console.debug(...args);
    }
  },
  error: (...args) => {
    if (!IsSilenced) {
      /* eslint-disable-next-line no-console -- This module is the package's one sanctioned caller
         of the console; every other module reports through it rather than disabling the rule
         again. */
      console.error(...args);
    }
  },
  info: (...args) => {
    if (!IsSilenced) {
      /* eslint-disable-next-line no-console -- This module is the package's one sanctioned caller
         of the console; every other module reports through it rather than disabling the rule
         again. */
      console.info(...args);
    }
  },
  warn: (...args) => {
    if (!IsSilenced) {
      /* eslint-disable-next-line no-console -- This module is the package's one sanctioned caller
         of the console; every other module reports through it rather than disabling the rule
         again. */
      console.warn(...args);
    }
  },
};
