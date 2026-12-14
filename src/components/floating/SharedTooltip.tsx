import type { FC } from 'react';
import { useEffect, useId, useRef, useState } from 'react';

import { Portal } from 'radix-ui';
import { DismissableLayer, Popper, Presence } from 'radix-ui/internal';

import type { TooltipAlign, TooltipSide } from './shared-tooltip-trigger-attributes';
import type { TooltipController, TooltipTarget } from './tooltip-controller';

import { cn } from '../../lib';

import { TooltipArrowClasses, TooltipSurfaceClasses } from './style/tooltip';
import { attachTooltipController, TooltipTriggerAttribute } from './tooltip-controller';

interface SharedTooltipState {
  readonly isOpen: boolean;
  readonly target: TooltipTarget;
}

export interface SharedTooltipProps {
  readonly delayDuration: number;
  readonly skipDelayDuration: number;
}

const sideOf = (element: HTMLElement): TooltipSide =>
  Popper.SIDE_OPTIONS.find(side => side === element.getAttribute(TooltipTriggerAttribute.side)) ??
  'top';

const alignOf = (element: HTMLElement): TooltipAlign =>
  Popper.ALIGN_OPTIONS.find(
    align => align === element.getAttribute(TooltipTriggerAttribute.align),
  ) ?? 'center';

const openStateOf = (target: TooltipTarget): 'delayed-open' | 'instant-open' =>
  target.wasDelayed ? 'delayed-open' : 'instant-open';

const nextStateOf = (
  previous: null | SharedTooltipState,
  target: null | TooltipTarget,
): null | SharedTooltipState => {
  if (target !== null) {
    return { isOpen: true, target };
  }
  /* istanbul ignore next -- unreachable by construction: the controller publishes null only after
     it published a target, so a close always follows an open. */
  return previous === null ? null : { ...previous, isOpen: false };
};

export const SharedTooltip: FC<SharedTooltipProps> = ({ delayDuration, skipDelayDuration }) => {
  const [state, setState] = useState<null | SharedTooltipState>(null);
  const controllerRef = useRef<null | TooltipController>(null);
  const id = useId();
  useEffect(() => {
    const controller = attachTooltipController({
      delayDuration,
      onTargetChange: target => setState(previous => nextStateOf(previous, target)),
      skipDelayDuration,
      view: window,
    });
    controllerRef.current = controller;
    return controller.detach;
  }, [delayDuration, skipDelayDuration]);
  const element = state?.target.element ?? null;
  const isOpen = state?.isOpen ?? false;
  useEffect(() => {
    if (element === null || !isOpen || element.hasAttribute('aria-describedby')) {
      return undefined;
    }
    element.setAttribute('aria-describedby', id);
    return () => element.removeAttribute('aria-describedby');
  }, [element, id, isOpen]);
  return (
    <Popper.Root>
      <Popper.Anchor virtualRef={{ current: element }} />
      {state === null || element === null ? null : (
        <Presence.Root present={state.isOpen}>
          <Portal.Root asChild>
            <DismissableLayer.Root
              asChild
              disableOutsidePointerEvents={false}
              onDismiss={() => controllerRef.current?.dismiss()}
              onFocusOutside={event => event.preventDefault()}
            >
              <Popper.Content
                align={alignOf(element)}
                className={cn(
                  TooltipSurfaceClasses,
                  'max-w-xs origin-(--radix-popper-transform-origin)',
                )}
                data-slot='tooltip-content'
                data-state={state.isOpen ? openStateOf(state.target) : 'closed'}
                id={id}
                onAnimationEnd={() => setState(previous => (previous?.isOpen ? previous : null))}
                role='tooltip'
                side={sideOf(element)}
              >
                {element.getAttribute(TooltipTriggerAttribute.label)}
                <Popper.Arrow className={TooltipArrowClasses} />
              </Popper.Content>
            </DismissableLayer.Root>
          </Portal.Root>
        </Presence.Root>
      )}
    </Popper.Root>
  );
};
