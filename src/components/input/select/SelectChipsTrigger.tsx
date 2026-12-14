import type { ComponentProps, FC } from 'react';

import { Combobox as BaseCombobox } from '@base-ui/react/combobox';
import { XIcon } from 'lucide-react';

import { IconSize } from '../../../appearance/enums';
import { cn } from '../../../lib';
import { InputSurfaceFocus } from '../../../style/input-surface';
import { Icon } from '../../icons/Icon';
import { InputShell } from '../InputShell';

import { useSelectRoot } from './context';
import { markSelectTrigger } from './trigger-marker';

export interface SelectChipsTriggerProps extends Pick<
  ComponentProps<typeof InputShell>,
  'className' | 'hasChevron' | 'leading' | 'size'
> {
  readonly chipRemoveLabel?: string;
  readonly placeholder?: string;
}

export const SelectChipsTrigger: FC<SelectChipsTriggerProps> = ({
  chipRemoveLabel,
  placeholder,
  ...props
}) => {
  const { isOpen, isSearchable, selectedEntries } = useSelectRoot();
  if (!isSearchable) {
    throw new Error(
      'A SelectChipsTrigger rendered in a select that is not searchable: ' +
        'set isSearchable on its Select or SelectRoot.',
    );
  }
  return (
    <InputShell
      {...props}
      asChild
      content={
        <BaseCombobox.Chips className='flex min-w-0 flex-1 flex-wrap items-center gap-1 py-1'>
          {selectedEntries.map(entry => (
            <BaseCombobox.Chip
              className={cn(
                'flex h-5.5 items-center gap-1 rounded-sm px-1.5',
                'bg-muted text-xs font-medium',
              )}
              key={entry.id}
            >
              {entry.label}
              <BaseCombobox.ChipRemove
                aria-label={chipRemoveLabel}
                className='flex items-center opacity-50 hover:opacity-100'
              >
                <Icon icon={XIcon} size={IconSize.Xs} />
              </BaseCombobox.ChipRemove>
            </BaseCombobox.Chip>
          ))}
          <BaseCombobox.Input
            className='min-w-16 flex-1 bg-transparent outline-none'
            placeholder={placeholder}
          />
        </BaseCombobox.Chips>
      }
      focus={InputSurfaceFocus.Within}
      height='content'
      isOpen={isOpen}
    >
      <BaseCombobox.InputGroup />
    </InputShell>
  );
};

markSelectTrigger(SelectChipsTrigger, { hasSearchInput: true });
