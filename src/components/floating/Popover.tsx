import type { FC } from 'react';

import { Popover as BasePopover } from '@base-ui/react/popover';

export interface PopoverProps extends Omit<
  BasePopover.Root.Props,
  'defaultOpen' | 'modal' | 'open'
> {
  readonly isDefaultOpen?: boolean;
  readonly isModal?: BasePopover.Root.Props['modal'];
  readonly isOpen?: boolean;
}

export const Popover: FC<PopoverProps> = ({ isDefaultOpen, isModal, isOpen, ...props }) => (
  <BasePopover.Root {...props} defaultOpen={isDefaultOpen} modal={isModal} open={isOpen} />
);
