import type { ComponentProps, FC } from 'react';

import { DialogContent as GeneratedDialogContent } from '../../shadcn/dialog';

export interface DialogContentProps extends Omit<
  ComponentProps<typeof GeneratedDialogContent>,
  'showCloseButton'
> {
  /**
   * Whether the dialog renders its close button in the top-right corner.
   *
   * @default true
   */
  readonly hasCloseButton?: boolean;
}

export const DialogContent: FC<DialogContentProps> = ({ hasCloseButton, ...props }) => (
  <GeneratedDialogContent {...props} showCloseButton={hasCloseButton} />
);
