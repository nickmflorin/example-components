import type { ComponentProps, FC } from 'react';
import { use, useCallback, useEffect, useRef, useState } from 'react';

/* eslint-disable-next-line no-restricted-imports -- this wrapper is what the restriction routes
   every other import of the generated tooltip through. */
import { Tooltip as TooltipRoot } from '../../shadcn/tooltip';

import {
  TooltipDelayDuration,
  TooltipOpenRefusalContext,
  TooltipSettingsContext,
} from './tooltip-settings';

export interface TooltipProps extends ComponentProps<typeof TooltipRoot> {
  /**
   * Whether the tooltip is held closed, however its trigger is reached.
   *
   * @default false
   */
  readonly isDisabled?: boolean;
}

export const Tooltip: FC<TooltipProps> = ({
  defaultOpen = false,
  delayDuration,
  isDisabled = false,
  onOpenChange,
  open,
  ...props
}) => {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const settings = use(TooltipSettingsContext);
  const openDelay = delayDuration ?? settings?.delayDuration ?? TooltipDelayDuration;
  const wasDisabledRef = useRef(isDisabled);
  const staleOpensUntil = useRef(0);
  useEffect(() => {
    if (isDisabled) {
      wasDisabledRef.current = true;
    } else if (wasDisabledRef.current) {
      wasDisabledRef.current = false;
      staleOpensUntil.current = performance.now() + openDelay;
    }
  }, [isDisabled, openDelay]);
  const refusesOpen = useCallback(
    () => isDisabled || performance.now() < staleOpensUntil.current,
    [isDisabled],
  );
  if (isDisabled && uncontrolledOpen) {
    setUncontrolledOpen(false);
  }
  return (
    <TooltipOpenRefusalContext value={refusesOpen}>
      <TooltipRoot
        {...props}
        delayDuration={delayDuration}
        onOpenChange={isOpen => {
          if (!isDisabled && !(isOpen && performance.now() < staleOpensUntil.current)) {
            setUncontrolledOpen(isOpen);
            onOpenChange?.(isOpen);
          }
        }}
        open={isDisabled ? false : (open ?? uncontrolledOpen)}
      />
    </TooltipOpenRefusalContext>
  );
};
