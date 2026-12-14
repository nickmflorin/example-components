import type { ComponentProps, FC, PointerEvent } from 'react';
import { useState } from 'react';

import { cn } from '../../../lib/class-names';
import { ActionControlGroupContext } from '../../buttons/context/action-control-group-context';

export interface ActionControlGroupProps extends ComponentProps<'div'> {
  /**
   * The condition under which pointer or keyboard focus inside the group opens it.
   *
   * @default true
   */
  readonly isExpandable?: boolean;
}

const IsTouchPointer = {
  mouse: false,
  pen: false,
  touch: true,
} as const satisfies Record<PointerEvent['pointerType'], boolean>;

const isHoverCapable = (): boolean => window.matchMedia('(hover: hover)').matches;

export const ActionControlGroup: FC<ActionControlGroupProps> = ({
  children,
  className,
  isExpandable = true,
  onBlur,
  onFocus,
  onPointerEnter,
  onPointerLeave,
  ...props
}) => {
  const [isPointerInside, setIsPointerInside] = useState(false);
  const [isFocusVisibleWithin, setIsFocusVisibleWithin] = useState(false);
  const isExpanded = (isPointerInside || isFocusVisibleWithin) && isExpandable;
  return (
    <ActionControlGroupContext value={{ isExpanded }}>
      <div
        {...props}
        className={cn('group/action-group', className)}
        data-expanded={isExpanded ? '' : undefined}
        onBlur={event => {
          onBlur?.(event);
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setIsFocusVisibleWithin(false);
          }
        }}
        onFocus={event => {
          onFocus?.(event);
          setIsFocusVisibleWithin(isHoverCapable() && event.target.matches(':focus-visible'));
        }}
        onPointerEnter={event => {
          onPointerEnter?.(event);
          if (!IsTouchPointer[event.pointerType] && isHoverCapable()) {
            setIsPointerInside(true);
          }
        }}
        onPointerLeave={event => {
          onPointerLeave?.(event);
          setIsPointerInside(false);
        }}
        role='presentation'
      >
        {children}
      </div>
    </ActionControlGroupContext>
  );
};
