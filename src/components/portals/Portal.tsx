import type { FC, ReactNode } from 'react';
import { use } from 'react';
import { createPortal } from 'react-dom';

import type { PortalSlotsContextValue } from './context';

import { PortalSlotsContext } from './context';

/**
 * Defines the element a {@link Portal} renders its children into.
 */
export type PortalTarget =
  | { readonly container: HTMLElement | null; readonly slot?: never }
  | { readonly container?: never; readonly slot: string };

export type PortalProps = PortalTarget & { readonly children: ReactNode };

const elementOf = (
  target: PortalTarget,
  context: null | PortalSlotsContextValue,
): HTMLElement | null => {
  if (target.slot === undefined) {
    return target.container;
  }
  if (context === null) {
    throw new Error('A portal into a slot must be rendered inside a portal slots provider.');
  }
  return context.slots.get(target.slot) ?? null;
};

export const Portal: FC<PortalProps> = props => {
  const element = elementOf(props, use(PortalSlotsContext));
  return element === null ? null : createPortal(props.children, element);
};
