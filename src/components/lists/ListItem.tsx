import type { ComponentProps, FC } from 'react';

import { Slot } from '@radix-ui/react-slot';

import { mergeAxes } from '../../appearance/precedence';
import { cn } from '../../lib';
import { FocusOutline, HoverOutline } from '../../style/focus';

import { ListItemDensity, ListItemSurface } from './types';

export interface ListItemProps extends ComponentProps<'li'> {
  readonly asChild?: boolean;
  readonly density?: `${ListItemDensity}`;
  /**
   * Whether the row draws its hover outline and hover tint while a pointer is over it.
   *
   * A row whose own links and controls are the targets leaves it off, so the frame never suggests
   * the row responds to a click it ignores.
   *
   * @default false
   */
  readonly isHoverable?: boolean;
  /**
   * The shade of the row's background, at rest and on hover.
   *
   * @default 'raised'
   */
  readonly surface?: `${ListItemSurface}`;
}

const DensityClasses = {
  [ListItemDensity.Compact]: 'pt-1.5 pr-1.5 pb-3 pl-3',
  [ListItemDensity.Regular]: 'py-2.5 pr-3 pl-2',
} as const satisfies Record<ListItemDensity, string>;

const SurfaceRestingClasses = {
  [ListItemSurface.Inset]: 'bg-surface-raised-inset',
  [ListItemSurface.Raised]: 'bg-surface-raised',
} as const satisfies Record<ListItemSurface, string>;

const SurfaceHoverClasses = {
  [ListItemSurface.Inset]: 'hover:bg-surface-raised-inset-hover',
  [ListItemSurface.Raised]: 'hover:bg-surface-raised-hover',
} as const satisfies Record<ListItemSurface, string>;

export const ListItem: FC<ListItemProps> = ({
  asChild = false,
  density,
  isHoverable = false,
  surface,
  ...props
}) => {
  const Component = asChild ? Slot : 'li';
  return (
    <Component
      data-slot='item'
      {...props}
      className={mergeAxes(
        'ListItem',
        cn(
          'group/item flex flex-nowrap items-start gap-1',
          'rounded-lg border border-surface-raised-border',
          'text-card-foreground shadow-sm',
          'outline-offset-[-1px] outline-transparent',
          'transition-[background-color,outline-color] duration-100',
          'motion-safe:transition-[background-color,outline-color,outline-width,outline-offset]',
          'motion-safe:ease-out',
          FocusOutline,
          {
            [HoverOutline]: isHoverable,
            [SurfaceHoverClasses[surface ?? ListItemSurface.Raised]]: isHoverable,
          },
          props.className,
        ),
        {
          density: {
            fallback: ListItemDensity.Regular,
            record: DensityClasses,
            value: density,
          },
          surface: {
            fallback: ListItemSurface.Raised,
            record: SurfaceRestingClasses,
            value: surface,
          },
        },
      )}
    />
  );
};
