import type { FC, HTMLAttributes, ReactElement } from 'react';
import { cloneElement } from 'react';

import { useRender } from '@base-ui/react/use-render';

import { cn } from '../../lib';

export interface RaisedSurfaceProps extends HTMLAttributes<HTMLElement> {
  readonly render?: ReactElement;
}

export const RaisedSurface: FC<RaisedSurfaceProps> = ({ children, className, render, ...props }) =>
  useRender({
    defaultTagName: 'div',
    props: {
      ...props,
      children,
      className: cn('raised-surface', className),
      'data-slot': 'raised-surface',
    },
    render:
      render === undefined || children === undefined
        ? render
        : cloneElement(render, undefined, children),
  });
