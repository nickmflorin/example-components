import type { ComponentType, FC, ReactElement, ReactNode } from 'react';

import { Combobox as BaseCombobox } from '@base-ui/react/combobox';
import { Select as BaseSelect } from '@base-ui/react/select';

import type { FloatingSurfaceProps } from '../../../floating/FloatingSurface';
import type { FloatingPlacement, FloatingPositionerPlacement } from '../../../floating/types';

import { FloatingSurface } from '../../../floating/FloatingSurface';
import { floatingPanelPartsOf } from '../../../floating/placement';
import { useSelectRoot } from '../context';

interface SelectPanelPositionerProps extends FloatingPositionerPlacement {
  readonly children: ReactNode;
  readonly className: string;
}

interface SelectPanelEngineParts {
  readonly Popup: ComponentType<{ readonly render: ReactElement }>;
  readonly Portal: ComponentType<{ readonly children: ReactNode }>;
  readonly Positioner: ComponentType<SelectPanelPositionerProps>;
}

const ListboxPositioner: FC<SelectPanelPositionerProps> = props => (
  <BaseSelect.Positioner {...props} alignItemWithTrigger={false} />
);

const SearchablePanelParts: SelectPanelEngineParts = {
  Popup: BaseCombobox.Popup,
  Portal: BaseCombobox.Portal,
  Positioner: BaseCombobox.Positioner,
};

const ListboxPanelParts: SelectPanelEngineParts = {
  Popup: BaseSelect.Popup,
  Portal: BaseSelect.Portal,
  Positioner: ListboxPositioner,
};

export interface SelectPanelProps extends FloatingPlacement, FloatingSurfaceProps {}

export const SelectPanel: FC<SelectPanelProps> = props => {
  const { isSearchable } = useSelectRoot();
  const { Popup, Portal, Positioner } = isSearchable ? SearchablePanelParts : ListboxPanelParts;
  const { placement, surface } = floatingPanelPartsOf(props);
  return (
    <Portal>
      <Positioner {...placement} className='isolate z-50'>
        <Popup render={<FloatingSurface {...surface} />} />
      </Positioner>
    </Portal>
  );
};
