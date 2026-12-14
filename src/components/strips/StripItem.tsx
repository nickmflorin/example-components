import type { ComponentProps, FC, ReactElement } from 'react';

import { Slot } from '@radix-ui/react-slot';

import { cn } from '../../lib';

import { StripItemState } from './util/item-states';

const StripItemStates = {
  [StripItemState.Idle]: {
    classes: 'text-muted-foreground hover:bg-surface-raised-border/50 hover:text-foreground',
    isSelected: false,
  },
  [StripItemState.Selected]: { classes: 'text-foreground', isSelected: true },
  [StripItemState.Withheld]: { classes: 'text-muted-foreground/50', isSelected: false },
} as const satisfies Record<
  StripItemState,
  { readonly classes: string; readonly isSelected: boolean }
>;

export interface StripItemProps extends Omit<ComponentProps<typeof Slot>, 'children'> {
  readonly children: ReactElement;
  /**
   * Whether a selected item wears the gold edge.
   *
   * @default false
   */
  readonly isOutlined?: boolean;
  /**
   * Whether the item paints its own selected fill. When false, the item still takes the selected
   * text color, for a consumer whose moving indicator paints the fill instead.
   *
   * @default true
   */
  readonly isSurfaceDrawn?: boolean;
  readonly state: `${StripItemState}`;
}

export const StripItem: FC<StripItemProps> = ({
  className,
  isOutlined = false,
  isSurfaceDrawn = true,
  state,
  ...props
}) => {
  const hasSurface = StripItemStates[state].isSelected && isSurfaceDrawn;
  return (
    <Slot
      {...props}
      className={cn(
        StripItemStates[state].classes,
        hasSurface && isOutlined ? 'border-primary' : 'border-transparent',
        { 'bg-surface-raised-border': hasSurface },
        className,
      )}
    />
  );
};
