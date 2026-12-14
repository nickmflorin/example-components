import type { FC, ReactElement } from 'react';

import { ArrowLeft } from 'lucide-react';
import type { DistributiveOmit } from '@example/lib/types';

import type { IconButtonProps } from './IconButton';

import { IconButton } from './IconButton';

export type BackIconButtonProps = DistributiveOmit<
  IconButtonProps,
  'asChild' | 'children' | 'color' | 'icon' | 'iconSize' | 'size' | 'variant'
> & {
  readonly children: ReactElement;
};

export const BackIconButton: FC<BackIconButtonProps> = ({ children, ...props }) => (
  <IconButton
    {...props}
    asChild
    color='neutral'
    icon={ArrowLeft}
    iconSize='md'
    size='sm'
    variant='ghost'
  >
    {children}
  </IconButton>
);
