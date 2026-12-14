import type { ComponentProps, FC } from 'react';

import { SheetContent as GeneratedSheetContent } from '../../shadcn/sheet';

export interface SheetContentProps extends Omit<
  ComponentProps<typeof GeneratedSheetContent>,
  'showCloseButton'
> {
  /**
   * Whether the sheet renders its close button in the top-right corner.
   *
   * @default true
   */
  readonly hasCloseButton?: boolean;
}

export const SheetContent: FC<SheetContentProps> = ({ hasCloseButton, ...props }) => (
  <GeneratedSheetContent {...props} showCloseButton={hasCloseButton} />
);
