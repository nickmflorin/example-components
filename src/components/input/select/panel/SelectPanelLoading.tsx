import type { ComponentProps, FC } from 'react';

import { IconSize } from '../../../../appearance/enums';
import { cn } from '../../../../lib';
import { Spinner } from '../../../loading/Spinner';
import { useSelectPanel } from '../hooks';

export interface SelectPanelLoadingProps extends ComponentProps<'div'> {}

export const SelectPanelLoading: FC<SelectPanelLoadingProps> = ({ children, ...props }) => {
  const { entries, isLoading } = useSelectPanel();
  if (!isLoading || entries.length > 0) {
    return null;
  }
  return (
    <div
      {...props}
      aria-busy
      className={cn(
        'flex items-center justify-center gap-2 px-2 py-3',
        'text-[13px] text-muted-foreground',
        props.className,
      )}
      data-slot='select-panel-loading'
    >
      <Spinner size={IconSize.Sm} />
      {children}
    </div>
  );
};
