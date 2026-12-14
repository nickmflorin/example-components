import type { ComponentType, FC, HTMLAttributes, ReactElement, ReactNode, Ref } from 'react';

import { Combobox as BaseCombobox } from '@base-ui/react/combobox';
import { Select as BaseSelect } from '@base-ui/react/select';

import { cn } from '../../../../lib';
import { MenuItemFrame } from '../../../menus/items/MenuItemFrame';
import { useSelectPanel } from '../hooks';

interface SelectPanelListItemState {
  readonly selected: boolean;
}

interface SelectPanelListItemProps {
  readonly disabled: boolean;
  readonly label?: string;
  readonly render: (
    props: Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'title'> & {
      readonly ref?: Ref<HTMLDivElement>;
    },
    state: SelectPanelListItemState,
  ) => ReactElement;
  readonly value: string;
}

interface SelectPanelListContainerProps {
  readonly 'aria-busy': boolean;
  readonly children: ReactNode;
  readonly className: string;
}

interface SelectPanelListEngineParts {
  readonly Item: ComponentType<SelectPanelListItemProps>;
  readonly itemLabelProps: (label: string) => Pick<SelectPanelListItemProps, 'label'>;
  readonly List: ComponentType<SelectPanelListContainerProps>;
}

const SearchableListParts: SelectPanelListEngineParts = {
  Item: BaseCombobox.Item,
  itemLabelProps: () => ({}),
  List: BaseCombobox.List,
};

const ListboxListParts: SelectPanelListEngineParts = {
  Item: BaseSelect.Item,
  itemLabelProps: label => ({ label }),
  List: BaseSelect.List,
};

export interface SelectPanelListProps {
  readonly className?: string;
}

export const SelectPanelList: FC<SelectPanelListProps> = ({ className }) => {
  const { entries, isLoading, search } = useSelectPanel();
  if (entries.length === 0) {
    return null;
  }
  const { Item, itemLabelProps, List } = search.isSearchable
    ? SearchableListParts
    : ListboxListParts;
  return (
    <List
      aria-busy={isLoading}
      className={cn('flex flex-col gap-px', { 'opacity-60': isLoading }, className)}
    >
      {entries.map(entry => (
        <Item
          {...itemLabelProps(entry.label)}
          disabled={entry.isDisabled}
          key={entry.id}
          render={(itemProps, { selected }) => (
            <MenuItemFrame {...itemProps} {...entry.content} isSelected={selected} />
          )}
          value={entry.id}
        />
      ))}
    </List>
  );
};
