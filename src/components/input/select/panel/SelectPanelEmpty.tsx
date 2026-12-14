import type { ComponentProps, FC } from 'react';

import { cn, nodeHasRenderableContent } from '../../../../lib';
import { useSelectPanel } from '../hooks';

export interface SelectPanelEmptyProps extends ComponentProps<'div'> {}

export const SelectPanelEmpty: FC<SelectPanelEmptyProps> = props => {
  const { entries, isLoading } = useSelectPanel();
  if (isLoading || entries.length > 0 || !nodeHasRenderableContent(props.children)) {
    return null;
  }
  return (
    <div
      {...props}
      className={cn('px-2 py-3 text-center text-[13px] text-muted-foreground', props.className)}
      data-slot='select-panel-empty'
    />
  );
};
