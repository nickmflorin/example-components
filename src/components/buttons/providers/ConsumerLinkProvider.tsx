import type { FC, ReactNode } from 'react';
import { useState } from 'react';

import type { ConsumerLinkComponent } from '../types/links';

import { ConsumerLinkContext } from '../context/consumer-link-context';

export interface ConsumerLinkProviderProps {
  readonly children: ReactNode;
  /**
   * The link implementation a consuming application provides, specific to its framework or
   * app-level details rather than to this package.
   *
   * @see {@link ConsumerLinkComponent}
   */
  readonly component: ConsumerLinkComponent;
}

/**
 * Renders a provider of the consumer-specific, framework-specific link implementation to every
 * {@link Link}, so that this general UI package carries no framework or app specifics.
 *
 * @see {@link Link} for further explanation.
 */
export const ConsumerLinkProvider: FC<ConsumerLinkProviderProps> = ({ children, component }) => {
  /* eslint-disable-next-line react/hook-use-state -- the setter is deliberately absent: the value
     is pinned on the provider's first render and must never change, which is what makes an
     implementation declared inline harmless rather than a remount of every link in the
     application. */
  const [pinnedComponent] = useState(() => component);
  return <ConsumerLinkContext value={pinnedComponent}>{children}</ConsumerLinkContext>;
};
