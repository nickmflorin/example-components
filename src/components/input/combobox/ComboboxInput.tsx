import type { ComponentProps, FC } from 'react';

import { ComboboxInput as GeneratedComboboxInput } from '../../../shadcn/combobox';

export interface ComboboxInputProps extends Omit<
  ComponentProps<typeof GeneratedComboboxInput>,
  'showClear' | 'showTrigger'
> {
  /**
   * Whether the input renders a control that clears the selection once something is picked.
   *
   * @default false
   */
  readonly isClearVisible?: boolean;
  /**
   * Whether the input renders the built-in button that opens the list.
   *
   * @default true
   */
  readonly isTriggerVisible?: boolean;
}

export const ComboboxInput: FC<ComboboxInputProps> = ({
  isClearVisible,
  isTriggerVisible,
  ...props
}) => (
  <GeneratedComboboxInput {...props} showClear={isClearVisible} showTrigger={isTriggerVisible} />
);
