import type { ComponentProps, FC } from 'react';

import { X } from 'lucide-react';

import { cn } from '../../lib';

export interface BadgeCloseProps extends Omit<ComponentProps<'button'>, 'children' | 'type'> {
  readonly 'aria-label': string;
}

export const BadgeClose: FC<BadgeCloseProps> = ({ className, ...props }) => (
  <button
    {...props}
    className={cn(
      'relative inline-flex size-[1.25em] flex-none items-center justify-center rounded-full',
      'cursor-pointer outline-none transition-colors',
      'hover:bg-[color-mix(in_oklab,currentColor_16%,transparent)]',
      'active:bg-[color-mix(in_oklab,currentColor_26%,transparent)]',
      'focus-visible:ring-2 focus-visible:ring-[color:var(--role-ring)]',
      className,
    )}
    data-slot='badge-close'
    type='button'
  >
    <X aria-hidden className='size-[0.85em]' />
  </button>
);
