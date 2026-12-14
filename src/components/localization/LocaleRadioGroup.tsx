import type { FC } from 'react';

import type { LocalePickerProps } from './LocaleLabel';

import { DropdownMenuRadioGroup, DropdownMenuRadioItem } from '../menus';

import { LocaleLabel } from './LocaleLabel';

export const LocaleRadioGroup: FC<LocalePickerProps> = ({ current, label, onSelect, options }) => (
  <DropdownMenuRadioGroup aria-label={label} onValueChange={onSelect} value={current.value}>
    {options.map(option => (
      <DropdownMenuRadioItem className='font-normal' key={option.value} value={option.value}>
        <LocaleLabel option={option} />
      </DropdownMenuRadioItem>
    ))}
  </DropdownMenuRadioGroup>
);
