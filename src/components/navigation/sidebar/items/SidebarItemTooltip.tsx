import type { ReactNode } from 'react';

import type { SidebarItemDefinition } from '../types';

import { Tooltip, TooltipContent, TooltipTrigger } from '../../../floating';
import { SidebarArrangement } from '../context/sidebar';
import { useSidebar } from '../hooks/use-sidebar';
import { sidebarItemFormHasPart, SidebarItemPart } from '../types';

export interface SidebarItemTooltipProps<V extends string = string> extends Pick<
  SidebarItemDefinition<V>,
  'description' | 'label'
> {
  readonly children: ReactNode;
}

export const SidebarItemTooltip = <V extends string>({
  children,
  description,
  label,
}: SidebarItemTooltipProps<V>): ReactNode => {
  const context = useSidebar();

  if (
    context.type !== SidebarArrangement.Rail ||
    sidebarItemFormHasPart(context.form, SidebarItemPart.Label) ||
    context.form.tooltip === false
  ) {
    return children;
  }
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent className='flex flex-col' side={context.tooltipSide}>
        <span className='font-medium'>{label}</span>
        {description === undefined ? null : (
          <span className='text-background/70'>{description}</span>
        )}
      </TooltipContent>
    </Tooltip>
  );
};
