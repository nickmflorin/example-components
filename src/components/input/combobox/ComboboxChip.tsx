import type { ComponentProps, FC } from 'react';

import { ComboboxChip as GeneratedComboboxChip } from '../../../shadcn/combobox';

export interface ComboboxChipProps extends Omit<
  ComponentProps<typeof GeneratedComboboxChip>,
  'showRemove'
> {
  /**
   * Whether the chip renders the button that removes its value from the selection.
   *
   * @default true
   */
  readonly isRemoveVisible?: boolean;
}

export const ComboboxChip: FC<ComboboxChipProps> = ({ isRemoveVisible, ...props }) => (
  <GeneratedComboboxChip {...props} showRemove={isRemoveVisible} />
);
