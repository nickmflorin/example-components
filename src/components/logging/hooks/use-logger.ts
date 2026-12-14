import { use } from 'react';

import type { Logger } from '@/logger';
import { FallbackLogger } from '@/logger/fallback-logger';

import { LoggingContext } from '../context';

/**
 * Reads the logger the application provided, or the console-backed fallback where it provided none.
 */
export const useLogger = (): Logger => use(LoggingContext) ?? FallbackLogger;
