import type { ReactElement, ReactNode } from 'react';

import type { DistributiveOmit } from '@example/lib/types';

import type { DropdownButtonProps } from '../../buttons/DropdownButton';

import { Color, ColorVariant } from '../../../appearance/enums';

import { useSelectRoot } from './context';
import { SelectRootTrigger } from './SelectRootTrigger';
import { SelectValueLabel } from './SelectValueLabel';
import { markSelectTrigger } from './trigger-marker';

export type SelectButtonTriggerProps = DistributiveOmit<
  DropdownButtonProps,
  'children' | 'isOpen'
> & {
  readonly placeholder?: ReactNode;
};

export const SelectButtonTrigger = ({
  placeholder,
  ...props
}: SelectButtonTriggerProps): ReactElement => {
  const { placeholder: defaultPlaceholder, selectedEntries } = useSelectRoot();
  return (
    <SelectRootTrigger color={Color.Neutral} variant={ColorVariant.Outlined} {...props}>
      {selectedEntries.length === 0 ? (placeholder ?? defaultPlaceholder) : <SelectValueLabel />}
    </SelectRootTrigger>
  );
};

markSelectTrigger(SelectButtonTrigger);
