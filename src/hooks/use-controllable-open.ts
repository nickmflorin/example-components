import { useCallback, useMemo, useState } from 'react';

/**
 * Defines the open-state props of a disclosure whose parent owns the state, which passes `isOpen`
 * and `onOpenChange` together and no `defaultIsOpen`.
 */
export interface ControlledOpenProps {
  readonly defaultIsOpen?: never;
  readonly isOpen: boolean;
  readonly onOpenChange: (isOpen: boolean) => void;
}

/**
 * Defines the open-state props of a disclosure that keeps its own state, which passes no `isOpen`
 * and may pass `defaultIsOpen` for the initial state and `onOpenChange` to observe changes.
 */
export interface UncontrolledOpenProps {
  readonly defaultIsOpen?: boolean;
  readonly isOpen?: never;
  readonly onOpenChange?: (isOpen: boolean) => void;
}

/**
 * Defines the open-state props of a disclosure as either {@link ControlledOpenProps} or
 * {@link UncontrolledOpenProps}.
 */
export type ControllableOpenProps = ControlledOpenProps | UncontrolledOpenProps;

/**
 * Defines the pair {@link useControllableOpen} returns.
 */
export type ControllableOpenTuple = readonly [
  isOpen: boolean,
  setIsOpen: (isOpen: boolean) => void,
];

/**
 * Resolves an open state from the parent's `isOpen` where it is controlled and from its own state
 * otherwise, and returns it with a setter that reports each change to `onOpenChange`.
 */
export const useControllableOpen = ({
  defaultIsOpen = false,
  isOpen,
  onOpenChange,
}: ControllableOpenProps): ControllableOpenTuple => {
  const [internalIsOpen, setInternalIsOpen] = useState(defaultIsOpen);
  const resolvedIsOpen = isOpen ?? internalIsOpen;
  const isControlled = isOpen !== undefined;

  const setIsOpen = useCallback(
    (nextIsOpen: boolean) => {
      if (!isControlled) {
        setInternalIsOpen(nextIsOpen);
      }
      onOpenChange?.(nextIsOpen);
    },
    [isControlled, onOpenChange],
  );
  return useMemo(() => [resolvedIsOpen, setIsOpen], [resolvedIsOpen, setIsOpen]);
};
