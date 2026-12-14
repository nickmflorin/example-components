import type { ComponentType, FC, ReactElement } from 'react';

import { Combobox as BaseCombobox } from '@base-ui/react/combobox';
import { Select as BaseSelect } from '@base-ui/react/select';
import type { DistributiveOmit } from '@example/lib/types';

import type { DropdownButtonProps } from '../../buttons/DropdownButton';

import { DropdownButton } from '../../buttons/DropdownButton';
import { useFieldControl } from '../../forms/hooks/use-field-control';

import { useSelectRoot } from './context';

interface SelectRootTriggerPartProps {
  readonly id?: string;
  readonly nativeButton?: boolean;
  readonly render: ReactElement;
}

export type SelectRootTriggerProps =
  | (DistributiveOmit<DropdownButtonProps, 'isOpen'> & {
      readonly asChild?: false;
      readonly isNativeButton?: never;
    })
  | {
      readonly asChild: true;
      readonly children: ReactElement;
      readonly isNativeButton?: boolean;
    };

export const SelectRootTrigger: FC<SelectRootTriggerProps> = ({
  asChild,
  children,
  isNativeButton,
  ...props
}) => {
  const { isOpen, isSearchable } = useSelectRoot();
  const { id } = useFieldControl({ id: 'id' in props ? props.id : undefined });
  const Trigger: ComponentType<SelectRootTriggerPartProps> = isSearchable
    ? BaseCombobox.Trigger
    : BaseSelect.Trigger;
  if (asChild) {
    return <Trigger id={id} nativeButton={isNativeButton} render={children} />;
  }
  return (
    <Trigger
      id={id}
      render={
        <DropdownButton {...props} isOpen={isOpen}>
          {children}
        </DropdownButton>
      }
    />
  );
};
