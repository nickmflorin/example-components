import { usePortalSlotRegistry } from './use-portal-slot-registry';

/**
 * Resolves the element registered under a slot's name, or null while no slot of that name is
 * mounted.
 */
export const usePortalSlot = (name: string): HTMLElement | null => {
  const { slots } = usePortalSlotRegistry();
  return slots.get(name) ?? null;
};
