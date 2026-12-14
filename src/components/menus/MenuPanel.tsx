import type { FC } from 'react';

import { Menu as BaseMenu } from '@base-ui/react/menu';

import type { FloatingSurfaceProps } from '../floating/FloatingSurface';
import type { FloatingPlacement } from '../floating/types';

import { FloatingSurface } from '../floating/FloatingSurface';
import { floatingPanelPartsOf } from '../floating/placement';

export interface MenuPanelProps extends FloatingPlacement, FloatingSurfaceProps {}

export const MenuPanel: FC<MenuPanelProps> = props => {
  const { placement, surface } = floatingPanelPartsOf(props);
  return (
    <BaseMenu.Portal>
      <BaseMenu.Positioner {...placement} className='isolate z-50'>
        <BaseMenu.Popup render={<FloatingSurface {...surface} />} />
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  );
};
