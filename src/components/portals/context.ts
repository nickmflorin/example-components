import { createContext } from 'react';

/**
 * Defines the registry of named slot elements a {@link PortalSlotsProvider} shares with the slots
 * that register in it and the portals that render into them.
 */
export interface PortalSlotsContextValue {
  readonly register: (name: string, element: HTMLElement) => void;
  readonly slots: ReadonlyMap<string, HTMLElement>;
  readonly unregister: (name: string, element: HTMLElement) => void;
}

/**
 * Defines the context that carries the portal slot registry, which is null outside a
 * {@link PortalSlotsProvider}.
 *
 * The display name keeps this module's compiled bytes different from the other bare context
 * modules. Assets are cached as immutable, so a stale cached importer can resolve a module whose
 * bytes match another's to the wrong one, and then read the wrong context on every route that
 * renders a slot.
 */
export const PortalSlotsContext = createContext<null | PortalSlotsContextValue>(null);

PortalSlotsContext.displayName = 'PortalSlotsContext';
