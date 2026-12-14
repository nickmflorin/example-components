import { use } from 'react';

import type { PortalSlotsContextValue } from '../context';

import { PortalSlotsContext } from '../context';

/**
 * Reads the portal slot registry the nearest {@link PortalSlotsProvider} shares, and throws when
 * no provider is above the caller.
 */
export const usePortalSlotRegistry = (): PortalSlotsContextValue => {
  const context = use(PortalSlotsContext);
  if (context === null) {
    throw new Error('A portal slot must be rendered inside a portal slots provider.');
  }
  return context;
};
