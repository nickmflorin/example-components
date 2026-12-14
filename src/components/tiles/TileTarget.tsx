import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib';
import { FocusOutlineWithin } from '../../style/focus';

import { useIsTileInteractive } from './context';

export type TileTargetProps = ComponentProps<'div'>;

export const TileTarget: FC<TileTargetProps> = ({ className, ...props }) => {
  const isInteractive = useIsTileInteractive();
  return (
    <div
      data-slot='tile-target'
      {...props}
      className={cn(
        {
          '*:focus-visible:border-transparent *:focus-visible:ring-0': isInteractive,
          'cursor-pointer *:outline-none': isInteractive,
          [FocusOutlineWithin]: isInteractive,
          'rounded-(--radius-card)': isInteractive,
        },
        className,
      )}
      data-press-target={isInteractive ? '' : undefined}
    />
  );
};
