import type { FC, ReactNode } from 'react';
import { useState } from 'react';

import type { Logger } from '@/logger';

import { LoggingContext } from './context';

export interface LoggingProviderProps {
  readonly children?: ReactNode;
  /**
   * The logger every `ui/*` module beneath the provider logs through, read once: a logger passed on
   * a later render is ignored.
   */
  readonly logger: Logger;
}

export const LoggingProvider: FC<LoggingProviderProps> = ({ children, logger }) => {
  /* eslint-disable-next-line react/hook-use-state -- the value is pinned on the first render and
     has no setter by design: a logger declared inline in a root layout would otherwise give every
     consumer a new context value on each render. */
  const [initialLogger] = useState(() => logger);
  return <LoggingContext value={initialLogger}>{children}</LoggingContext>;
};
