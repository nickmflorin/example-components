import type { FC } from 'react';

import type { LocalePickerProps } from './LocaleLabel';

import {
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from '../menus';

import { LocaleLabel } from './LocaleLabel';
import { LocaleRadioGroup } from './LocaleRadioGroup';

export const LocaleSubmenu: FC<LocalePickerProps> = ({ current, label, onSelect, options }) => (
  <DropdownMenuSub>
    <DropdownMenuSubTrigger aria-label={`${label}: ${current.code} ${current.name}`}>
      <LocaleLabel isCurrent option={current} />
    </DropdownMenuSubTrigger>
    <DropdownMenuPortal>
      <DropdownMenuSubContent>
        <LocaleRadioGroup current={current} label={label} onSelect={onSelect} options={options} />
      </DropdownMenuSubContent>
    </DropdownMenuPortal>
  </DropdownMenuSub>
);
