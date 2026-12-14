import type { FC, ReactNode } from 'react';
import { useCallback, useMemo, useState } from 'react';

import { PortalSlotsContext } from './context';

export interface PortalSlotsProviderProps {
  readonly children: ReactNode;
}

const withoutSlot = (
  slots: ReadonlyMap<string, HTMLElement>,
  name: string,
): ReadonlyMap<string, HTMLElement> => {
  const remaining = new Map(slots);
  remaining.delete(name);
  return remaining;
};

export const PortalSlotsProvider: FC<PortalSlotsProviderProps> = ({ children }) => {
  const [slots, setSlots] = useState<ReadonlyMap<string, HTMLElement>>(() => new Map());

  const register = useCallback(
    (name: string, element: HTMLElement) =>
      setSlots(current =>
        current.get(name) === element ? current : new Map(current).set(name, element),
      ),
    [],
  );
  const unregister = useCallback(
    (name: string, element: HTMLElement) =>
      setSlots(current => (current.get(name) === element ? withoutSlot(current, name) : current)),
    [],
  );

  const value = useMemo(() => ({ register, slots, unregister }), [register, slots, unregister]);
  return <PortalSlotsContext value={value}>{children}</PortalSlotsContext>;
};
