import type { FC, ReactNode } from 'react';
import { useCallback, useMemo, useState } from 'react';

import { SidebarCloseReason, SidebarStateContext } from '../context';

export interface SidebarStateProviderProps {
  readonly children: ReactNode;
  /**
   * Whether the drawer starts open.
   *
   * @default false
   */
  readonly isInitiallyOpen?: boolean;
}

/**
 * Defines the drawer's state as one value rather than an open flag beside a reason.
 *
 * The pair would admit a combination the drawer cannot be in (open, and carrying the reason it
 * closed), and every reader would then have to rule it out by hand. Stated as a union there is no
 * such combination to rule out, and the reason is reachable only where one exists.
 */
type SidebarDrawerState =
  | { readonly reason: SidebarCloseReason; readonly status: 'closed' }
  | { readonly status: 'open' };

const InitiallyClosed: SidebarDrawerState = {
  reason: SidebarCloseReason.Dismissed,
  status: 'closed',
};

export const SidebarStateProvider: FC<SidebarStateProviderProps> = ({
  children,
  isInitiallyOpen = false,
}) => {
  const [state, setState] = useState<SidebarDrawerState>(
    isInitiallyOpen ? { status: 'open' } : InitiallyClosed,
  );

  const close = useCallback(
    () => setState({ reason: SidebarCloseReason.Dismissed, status: 'closed' }),
    [],
  );
  const closeForNavigation = useCallback(
    () => setState({ reason: SidebarCloseReason.Navigated, status: 'closed' }),
    [],
  );
  const open = useCallback(() => setState({ status: 'open' }), []);
  const toggle = useCallback(
    () => setState(current => (current.status === 'open' ? InitiallyClosed : { status: 'open' })),
    [],
  );

  const value = useMemo(
    () => ({
      close,
      closeForNavigation,
      closeReason: state.status === 'closed' ? state.reason : null,
      isOpen: state.status === 'open',
      open,
      toggle,
    }),
    [close, closeForNavigation, open, state, toggle],
  );
  return <SidebarStateContext value={value}>{children}</SidebarStateContext>;
};
