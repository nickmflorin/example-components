import type { FC } from 'react';

import type { SidebarItemBodyProps } from '../types';

import { cn } from '../../../../lib';
import { slotAnyNode } from '../../../../lib/react/slot';
import { useSidebar } from '../hooks/use-sidebar';
import { sidebarItemFormHasPart, SidebarItemPart } from '../types';

import { SidebarItemDescription } from './SidebarItemDescription';
import { SidebarItemIcon } from './SidebarItemIcon';
import { SidebarItemLabel } from './SidebarItemLabel';

export const SidebarItemBody: FC<SidebarItemBodyProps> = ({ description, icon, label }) => {
  const { form } = useSidebar();
  const hasLabel = sidebarItemFormHasPart(form, SidebarItemPart.Label);
  const hasDescription = sidebarItemFormHasPart(form, SidebarItemPart.Description);
  return (
    <>
      {sidebarItemFormHasPart(form, SidebarItemPart.Icon) ? (
        <SidebarItemIcon className={cn({ 'size-full rounded-lg': !hasLabel })} icon={icon} />
      ) : null}
      <span className={cn('flex min-w-0 flex-col', { 'sr-only': !hasLabel })}>
        {slotAnyNode(label, 'label', SidebarItemLabel)}
        {hasDescription || !hasLabel
          ? slotAnyNode(description, 'description', SidebarItemDescription)
          : null}
      </span>
    </>
  );
};
