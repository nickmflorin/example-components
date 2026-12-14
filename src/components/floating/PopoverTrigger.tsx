import type { FC, ReactElement, ReactNode } from 'react';

import { Popover as BasePopover } from '@base-ui/react/popover';

interface PopoverTriggerPartProps extends Omit<
  BasePopover.Trigger.Props,
  'children' | 'disabled' | 'nativeButton' | 'openOnHover' | 'render'
> {
  readonly isDisabled?: boolean;
  readonly shouldOpenOnHover?: boolean;
}

export type PopoverTriggerProps = PopoverTriggerPartProps &
  (
    | {
        readonly asChild: true;
        readonly children: ReactElement;
        readonly isNativeButton?: boolean;
      }
    | {
        readonly asChild?: false;
        readonly children: ReactNode;
        readonly isNativeButton?: never;
      }
  );

export const PopoverTrigger: FC<PopoverTriggerProps> = ({
  asChild,
  children,
  isDisabled,
  isNativeButton,
  shouldOpenOnHover,
  ...props
}) => {
  if (asChild) {
    return (
      <BasePopover.Trigger
        {...props}
        disabled={isDisabled}
        nativeButton={isNativeButton}
        openOnHover={shouldOpenOnHover}
        render={children}
      />
    );
  }
  return (
    <BasePopover.Trigger {...props} disabled={isDisabled} openOnHover={shouldOpenOnHover}>
      {children}
    </BasePopover.Trigger>
  );
};
