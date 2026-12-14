import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib';

/**
 * Defines one locale as a locale picker lists it.
 */
export interface LocaleOption {
  readonly code: string;
  readonly dir: ComponentProps<'span'>['dir'];
  readonly englishName: string;
  readonly name: string;
  readonly value: string;
}

export interface LocalePickerProps {
  readonly current: LocaleOption;
  readonly label: string;
  readonly onSelect: (value: string) => void;
  readonly options: readonly LocaleOption[];
}

interface LocaleLabelProps extends Omit<ComponentProps<'span'>, 'children'> {
  readonly isCurrent?: boolean;
  readonly option: LocaleOption;
}

export const LocaleLabel: FC<LocaleLabelProps> = ({ isCurrent = false, option, ...props }) => {
  if (isCurrent) {
    return (
      <span {...props} className={cn('flex min-w-0 items-center gap-2', props.className)}>
        <span className='font-medium'>{option.code}</span>
        <span className='truncate text-muted-foreground' dir={option.dir}>
          {option.name}
        </span>
      </span>
    );
  }
  return (
    <span {...props} className={cn('flex flex-wrap items-center gap-x-2', props.className)}>
      <span className='font-medium'>{option.code}</span>
      <span dir={option.dir}>{option.name}</span>
      <span className='sr-only' dir='ltr' lang='en'>
        {option.englishName}
      </span>
    </span>
  );
};
