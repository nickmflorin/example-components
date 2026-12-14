import type { FC, ReactNode } from 'react';
import { useCallback, useId, useMemo, useRef } from 'react';

import type { CardOpenProps } from './types';

import { useControllableOpen } from '../../hooks/use-controllable-open';

import { CardSettingsContext, CardStateContext } from './context';

interface CardProviderBaseProps {
  readonly children?: ReactNode;
  readonly isCollapsible?: boolean;
}

export type CardProviderProps = CardOpenProps & CardProviderBaseProps;

export const CardProvider: FC<CardProviderProps> = ({
  children,
  isCollapsible = false,
  ...props
}) => {
  const [isOpen, setControllableIsOpen] = useControllableOpen(props);
  const contentId = useId();
  const titleId = useId();
  const rootRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const setIsOpen = useCallback(
    (nextIsOpen: boolean) => {
      if (!nextIsOpen && rootRef.current?.contains(document.activeElement)) {
        triggerRef.current?.focus();
      }
      setControllableIsOpen(nextIsOpen);
    },
    [setControllableIsOpen],
  );
  const toggle = useCallback(() => setIsOpen(!isOpen), [isOpen, setIsOpen]);
  const settings = useMemo(
    () => ({ contentId, isCollapsible, rootRef, titleId, triggerRef }),
    [contentId, isCollapsible, titleId],
  );
  const state = useMemo(() => ({ isOpen, setIsOpen, toggle }), [isOpen, setIsOpen, toggle]);
  return (
    <CardSettingsContext value={settings}>
      <CardStateContext value={state}>{children}</CardStateContext>
    </CardSettingsContext>
  );
};
