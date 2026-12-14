import type { FC, HTMLAttributes, ReactElement, ReactNode } from 'react';
import { cloneElement } from 'react';

import { useRender } from '@base-ui/react/use-render';

import type { SidebarIconSource } from './types';

import { cn } from '../../../lib';
import { FocusRing } from '../../../style/focus';
import { Icon } from '../../icons/Icon';

export interface SidebarActionProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  readonly children: ReactNode;
  /**
   * The glyph shown ahead of the label, drawn a step smaller than an item's.
   */
  readonly icon?: SidebarIconSource;
  /**
   * The consumer's own element for the action to adopt, which is how a router link arrives.
   */
  readonly render?: ReactElement;
}
export const SidebarAction: FC<SidebarActionProps> = ({
  children,
  className,
  icon,
  render,
  ...props
}) => {
  const content = (
    <>
      {icon === undefined ? null : (
        <span className='flex shrink-0 items-center [&>svg]:size-4'>
          <Icon icon={icon} />
        </span>
      )}
      {children}
    </>
  );
  return useRender({
    defaultTagName: 'button',
    props: {
      ...props,
      ...(render === undefined ? { type: 'button' as const } : {}),
      children: content,
      className: cn(
        'flex w-full items-center gap-2 rounded-md px-3 py-2',
        'text-[13px] font-medium text-foreground',
        'transition-[background-color,transform] duration-100',
        'hover:bg-sidebar-hover active:translate-y-[0.5px] active:bg-sidebar-pressed',
        FocusRing,
        className,
      ),
      'data-slot': 'sidebar-action',
    },
    render: render === undefined ? undefined : cloneElement(render, undefined, content),
  });
};
