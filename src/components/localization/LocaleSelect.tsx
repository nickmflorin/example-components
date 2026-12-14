import type { ComponentProps, FC } from 'react';

import type { LocalePickerProps } from './LocaleLabel';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../input/select/legacy';

import { LocaleLabel } from './LocaleLabel';

interface LocaleSelectProps
  extends LocalePickerProps, Omit<ComponentProps<'div'>, 'children' | 'onSelect'> {}

export const LocaleSelect: FC<LocaleSelectProps> = ({
  current,
  label,
  onSelect,
  options,
  ...props
}) => (
  <div {...props}>
    <Select onValueChange={onSelect} value={current.value}>
      <SelectTrigger aria-label={label} className='w-full min-w-0' size='sm'>
        <SelectValue>
          <LocaleLabel isCurrent option={current} />
        </SelectValue>
      </SelectTrigger>
      <SelectContent className='min-w-(--radix-select-trigger-width)' position='popper'>
        {options.map(option => (
          <SelectItem key={option.value} value={option.value}>
            <LocaleLabel option={option} />
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </div>
);
