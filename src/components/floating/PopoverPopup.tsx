import type { FC } from 'react';

import { Popover as BasePopover } from '@base-ui/react/popover';

import type { FloatingSurfaceProps } from './FloatingSurface';
import type { FloatingPlacement } from './types';

import { FloatingSurface } from './FloatingSurface';
import { floatingPanelPartsOf } from './placement';

export interface PopoverPopupProps extends FloatingPlacement, FloatingSurfaceProps {}

export const PopoverPopup: FC<PopoverPopupProps> = props => {
  const { placement, surface } = floatingPanelPartsOf(props);
  return (
    <BasePopover.Portal>
      <BasePopover.Positioner {...placement} className='isolate z-50'>
        <BasePopover.Popup render={<FloatingSurface padding='panel' {...surface} />} />
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
};
