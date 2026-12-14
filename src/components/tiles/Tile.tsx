import type { ComponentProps, FC, ReactElement } from 'react';
import { cloneElement } from 'react';

import { useRender } from '@base-ui/react/use-render';

import { cn } from '../../lib';

import { TileInteractivityContext } from './context';

export interface TileProps extends ComponentProps<'div'> {
  /**
   * Whether the tile presents itself as interactive, which the content inside it is told.
   */
  readonly isInteractive?: boolean;
  /**
   * Whether the tile is marked as the selected one.
   */
  readonly isSelected?: boolean;
  /**
   * The element the tile renders as in place of a `div`, given the tile's children.
   */
  readonly render?: ReactElement;
}

export const Tile: FC<TileProps> = ({
  children,
  className,
  isInteractive = false,
  isSelected = false,
  render,
  ...props
}) => {
  const element = useRender({
    defaultTagName: 'div',
    props: {
      ...props,
      children,
      className: cn('tile', className),
      'data-interactive': isInteractive ? '' : undefined,
      'data-selected': isSelected ? '' : undefined,
      'data-slot': 'tile',
    },
    render:
      render === undefined || children === undefined
        ? render
        : cloneElement(render, undefined, children),
  });
  return <TileInteractivityContext value={isInteractive}>{element}</TileInteractivityContext>;
};
