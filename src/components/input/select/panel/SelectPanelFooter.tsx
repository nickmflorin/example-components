import type { ComponentProps, FC } from 'react';

import { cn } from '../../../../lib';

export interface SelectPanelFooterProps extends ComponentProps<'div'> {}

export const SelectPanelFooter: FC<SelectPanelFooterProps> = props => (
  <div
    {...props}
    className={cn('flex items-center justify-end gap-2 border-t px-2 pt-1', props.className)}
    data-slot='select-panel-footer'
  />
);
