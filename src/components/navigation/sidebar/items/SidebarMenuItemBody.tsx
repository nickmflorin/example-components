import type { FC } from 'react';

import type { SidebarItemBodyProps } from '../types';

import { FontSizeClasses } from '../../../../appearance/fonts';
import { cn } from '../../../../lib';
import { slotAnyNode } from '../../../../lib/react/slot';
import { Icon } from '../../../icons/Icon';
import { useSidebar } from '../hooks/use-sidebar';
import { sidebarItemFormHasPart, SidebarItemPart } from '../types';

import { SidebarItemDescription } from './SidebarItemDescription';

export const SidebarMenuItemBody: FC<SidebarItemBodyProps> = ({ description, icon, label }) => {
  const { form, labelFontSize } = useSidebar();
  const hasLabel = sidebarItemFormHasPart(form, SidebarItemPart.Label);
  return (
    <>
      {sidebarItemFormHasPart(form, SidebarItemPart.Icon) ? <Icon icon={icon} /> : null}
      <span className={cn('flex min-w-0 flex-col', { 'sr-only': !hasLabel })}>
        <span
          className={cn(
            'truncate',
            labelFontSize === undefined ? null : FontSizeClasses[labelFontSize],
          )}
        >
          {label}
        </span>
        {sidebarItemFormHasPart(form, SidebarItemPart.Description) || !hasLabel
          ? slotAnyNode(description, 'description', SidebarItemDescription)
          : null}
      </span>
    </>
  );
};
