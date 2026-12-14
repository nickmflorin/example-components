import type { ComponentProps, FC } from 'react';

import { FontSize } from '../../../../appearance/enums';
import { FontSizeClasses } from '../../../../appearance/fonts';
import { mergeAxes } from '../../../../appearance/precedence';
import { cn } from '../../../../lib';
import { useSidebar } from '../hooks/use-sidebar';

import { SidebarItemText } from './SidebarItemText';

export type SidebarItemLabelProps = ComponentProps<'span'>;

export const SidebarItemLabel: FC<SidebarItemLabelProps> = props => {
  const { labelFontSize } = useSidebar();
  return (
    <SidebarItemText
      {...props}
      className={cn(
        'truncate font-semibold tracking-tight',
        mergeAxes('SidebarItemLabel', props.className, {
          fontSize: { fallback: FontSize.Sm, record: FontSizeClasses, value: labelFontSize },
        }),
      )}
    />
  );
};
