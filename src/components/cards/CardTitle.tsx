import type { FC, HTMLAttributes, ReactElement } from 'react';
import { cloneElement } from 'react';

import { useRender } from '@base-ui/react/use-render';

import { cn } from '../../lib';

import { useCardSettings } from './hooks/use-card-settings';

export interface CardTitleProps extends HTMLAttributes<HTMLElement> {
  readonly render?: ReactElement;
}

export const CardTitle: FC<CardTitleProps> = ({ children, className, render, ...props }) => {
  const settings = useCardSettings({ strict: false });
  return useRender({
    defaultTagName: 'h2',
    props: {
      ...props,
      children,
      className: cn(
        'font-semibold in-data-[slot=card-header]:text-[length:inherit]',
        'in-data-[slot=card-header]:leading-(--card-title-leading)',
        'in-data-[slot=card-header]:[&>*]:leading-(--card-title-leading)',
        className,
      ),
      'data-slot': 'card-title',
      id: settings?.isCollapsible === true ? settings.titleId : props.id,
    },
    render:
      render === undefined || children === undefined
        ? render
        : cloneElement(render, undefined, children),
  });
};
