import type { ComponentProps, FC } from 'react';
import { useCallback } from 'react';

import { usePortalSlotRegistry } from './hooks/use-portal-slot-registry';

export interface PortalSlotProps extends Omit<ComponentProps<'div'>, 'ref'> {
  readonly name: string;
}

export const PortalSlot: FC<PortalSlotProps> = ({ name, ...props }) => {
  const { register, unregister } = usePortalSlotRegistry();

  const registerSlot = useCallback(
    (element: HTMLDivElement) => {
      register(name, element);
      return () => unregister(name, element);
    },
    [name, register, unregister],
  );
  return <div {...props} ref={registerSlot} />;
};
