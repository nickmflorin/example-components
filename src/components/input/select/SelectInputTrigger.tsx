import type { ReactElement } from 'react';

import type { SelectButtonProps } from './SelectButton';

import { useSelectRoot } from './context';
import { SelectButton } from './SelectButton';
import { SelectRootTrigger } from './SelectRootTrigger';
import { SelectValueLabel } from './SelectValueLabel';
import { markSelectTrigger } from './trigger-marker';

export interface SelectInputTriggerProps extends Omit<SelectButtonProps, 'children'> {}

export const SelectInputTrigger = (props: SelectInputTriggerProps): ReactElement => {
  const { placeholder, selectedEntries } = useSelectRoot();
  return (
    <SelectRootTrigger asChild>
      <SelectButton {...props} placeholder={props.placeholder ?? placeholder}>
        {selectedEntries.length === 0 ? null : <SelectValueLabel />}
      </SelectButton>
    </SelectRootTrigger>
  );
};

markSelectTrigger(SelectInputTrigger);
