import type { Logger } from './types';

import { logger } from './logger';

const NoLoggerWarning =
  'No logger is configured for this application, so this message went to the console. Render ' +
  'LoggingProvider with a Logger in the root layout to choose where it goes.';

/**
 * Defines the logger {@link useLogger} returns where no {@link LoggingProvider} is rendered.
 *
 * The fallback wraps the package's own {@link logger}, so it is silent in a production browser
 * bundle for the same reason that one is: a library has no business writing to the console of an
 * application it does not own.
 */
export const FallbackLogger: Logger = {
  debug: (subject, payload) => {
    logger.warn(NoLoggerWarning);
    logger.debug(subject, payload);
  },
  error: (subject, payload) => {
    logger.warn(NoLoggerWarning);
    logger.error(subject, payload);
  },
  info: (subject, payload) => {
    logger.warn(NoLoggerWarning);
    logger.info(subject, payload);
  },
  warn: (subject, payload) => {
    logger.warn(NoLoggerWarning);
    logger.warn(subject, payload);
  },
};
