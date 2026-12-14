import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib';
import { SearchInput } from '../input/text/SearchInput';

import { useMenu } from './hooks/use-menu';

export interface MenuSearchInputProps extends Omit<
  ComponentProps<typeof SearchInput>,
  'aria-label' | 'onChange' | 'placeholder' | 'value'
> {
  readonly label: string;
}

export const MenuSearchInput: FC<MenuSearchInputProps> = ({
  className,
  inputClassName,
  label,
  ...props
}) => {
  const menu = useMenu();
  return (
    <SearchInput
      {...props}
      aria-label={label}
      className={cn(
        'has-[[data-slot=input-group-control]:focus-visible]:outline-1!',
        'has-[[data-slot=input-group-control]:focus-visible]:outline-offset-[-1px]!',
        'has-[[data-slot=input-group-control]:focus-visible]:outline-input-border!',
        className,
      )}
      inputClassName={cn('text-[13px] placeholder:text-[13px]', inputClassName)}
      onChange={event => menu.setQuery(event.target.value)}
      placeholder={label}
      value={menu.query}
    />
  );
};
