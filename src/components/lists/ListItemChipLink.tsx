import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib';
import { Link } from '../buttons/Link';

export type ListItemChipLinkProps = ComponentProps<typeof Link>;

export const ListItemChipLink: FC<ListItemChipLinkProps> = ({ className, ...props }) => (
  <Link
    {...props}
    className={cn(
      '-mx-2 rounded-sm px-2 py-0.75 -my-0.75 font-semibold',
      'transition-[background-color,color] motion-reduce:transition-none',
      'hover:bg-primary/15 hover:text-(--gold-bright)',
      'focus-visible:bg-primary/15 focus-visible:text-(--gold-bright)',
      className,
    )}
  />
);
