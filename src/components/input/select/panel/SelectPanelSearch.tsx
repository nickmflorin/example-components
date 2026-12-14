import type { ComponentProps, FC } from 'react';

import { Combobox as BaseCombobox } from '@base-ui/react/combobox';
import { SearchIcon } from 'lucide-react';

import { ControlSize, IconSize } from '../../../../appearance/enums';
import { cn } from '../../../../lib';
import { InputSurfaceFocus } from '../../../../style/input-surface';
import { Icon } from '../../../icons/Icon';
import { InputGroup } from '../../group/InputGroup';
import { InputGroupAddon } from '../../group/InputGroupAddon';

export interface SelectPanelSearchProps extends Pick<
  ComponentProps<typeof InputGroup>,
  'className'
> {
  readonly 'aria-label'?: string;
  readonly placeholder?: string;
}

export const SelectPanelSearch: FC<SelectPanelSearchProps> = ({
  'aria-label': ariaLabel,
  placeholder,
  ...props
}) => (
  <InputGroup
    {...props}
    className={cn('shrink-0', props.className)}
    focus={InputSurfaceFocus.QuietControl}
    size={ControlSize.Sm}
  >
    <InputGroupAddon>
      <Icon icon={SearchIcon} size={IconSize.Md} />
    </InputGroupAddon>
    <BaseCombobox.Input
      aria-label={ariaLabel}
      className='h-full min-w-0 flex-1 bg-transparent px-2 outline-none'
      data-slot='input-group-control'
      placeholder={placeholder}
    />
  </InputGroup>
);
