import { createContext } from 'react';

import type { Logger } from '@/logger';

/**
 * Defines the context that carries the logger, which is null where no logger is provided.
 *
 * The display name keeps this module's compiled bytes different from the other bare context
 * modules. Assets are cached as immutable, so a stale cached importer can resolve a module whose
 * bytes match another's to the wrong one, and then read the wrong context on every route that
 * renders a portal slot.
 */
export const LoggingContext = createContext<Logger | null>(null);

LoggingContext.displayName = 'LoggingContext';
