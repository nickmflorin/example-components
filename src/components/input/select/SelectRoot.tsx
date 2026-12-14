import type { FC, ReactElement, ReactNode } from 'react';
import { useCallback, useMemo } from 'react';

import { Combobox as BaseCombobox } from '@base-ui/react/combobox';
import { Select as BaseSelect } from '@base-ui/react/select';
import { pruneObject } from '@example/lib/primitives';

import type { SelectEntry, SelectPanelContextValue, SelectRootContextValue } from './context';
import type { UseSelectValueParams } from './hooks';
import type {
  SelectChangeDetails,
  SelectCommonState,
  SelectEngineValue,
  SelectItemContent,
  SelectReceipt,
  SelectSearchState,
  SelectSettings,
  SelectState,
} from './types';
import type { MenuItemSizing } from '../../menus/items/types';

import { MenuItemSettingsProvider } from '../../menus/items/MenuItemSettingsProvider';
import { SelectionMark, SelectionMarkSide } from '../../menus/items/types';
import { useInputValue } from '../hooks/use-input-value';

import { SelectPanelContext, SelectRootContext } from './context';
import { useSelectValue } from './hooks';
import { SelectMode, SelectReceiptKind } from './types';

const SelectModeSettings = {
  [SelectMode.Multi]: {
    isSelectedTinted: true,
    selectionMark: SelectionMark.Checkbox,
    selectionMarkSide: SelectionMarkSide.Start,
    shouldCloseOnChoice: false,
  },
  [SelectMode.Single]: {
    isSelectedTinted: true,
    selectionMark: SelectionMark.Check,
    selectionMarkSide: SelectionMarkSide.End,
    shouldCloseOnChoice: true,
  },
  [SelectMode.SingleNullable]: {
    isSelectedTinted: true,
    selectionMark: SelectionMark.Check,
    selectionMarkSide: SelectionMarkSide.End,
    shouldCloseOnChoice: true,
  },
} as const satisfies Record<SelectMode, SelectSettings>;

const UnnamedItemLabel = '';

const labelMatchesSearch = (label: string, search: string): boolean =>
  label.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase());

const isChangeReceived = <Mode extends SelectMode, Item, Value extends string>(
  receipt: SelectReceipt<Mode, Item, Value>,
  details: SelectChangeDetails,
): boolean => {
  switch (receipt.kind) {
    case SelectReceiptKind.Changed:
      return true;
    case SelectReceiptKind.Refused:
      details.cancel();
      return false;
    case SelectReceiptKind.Unchanged:
      return false;
  }
};

type SelectEngineSharedRootProps = Pick<
  BaseSelect.Root.Props<string, boolean>,
  keyof BaseCombobox.Root.Props<string, boolean> & keyof BaseSelect.Root.Props<string, boolean>
>;

type SelectEnginePassedRootProps = Omit<
  SelectEngineSharedRootProps,
  | 'children'
  | 'defaultOpen'
  | 'defaultValue'
  | 'disabled'
  | 'highlightItemOnHover'
  | 'isItemEqualToValue'
  | 'items'
  | 'itemToStringLabel'
  | 'itemToStringValue'
  | 'modal'
  | 'multiple'
  | 'name'
  | 'onOpenChange'
  | 'onValueChange'
  | 'open'
  | 'readOnly'
  | 'required'
  | 'value'
>;

interface SelectEngineRootProps extends SelectEnginePassedRootProps {
  readonly children: ReactNode;
  readonly isDisabled: boolean | undefined;
  readonly isModal?: boolean;
  readonly isMultiple: boolean;
  readonly isOpen: boolean;
  readonly isReadOnly?: boolean;
  readonly isRequired: boolean | undefined;
  readonly isSearchable: boolean;
  readonly itemToStringLabel: (id: string) => string;
  readonly name: string | undefined;
  readonly onOpenChange: (open: boolean, details: SelectChangeDetails) => void;
  readonly onSearchChange: (search: string) => void;
  readonly onValueChange: (value: SelectEngineValue, details: SelectChangeDetails) => void;
  readonly search: string;
  readonly shouldHighlightItemOnHover?: boolean;
  readonly value: SelectEngineValue;
}

const SelectEngineRoot: FC<SelectEngineRootProps> = ({
  isDisabled,
  isModal,
  isMultiple,
  isOpen,
  isReadOnly,
  isRequired,
  isSearchable,
  onSearchChange,
  search,
  shouldHighlightItemOnHover,
  ...props
}) => {
  if (isSearchable) {
    return (
      <BaseCombobox.Root<string, boolean>
        {...props}
        disabled={isDisabled}
        filter={null}
        highlightItemOnHover={shouldHighlightItemOnHover}
        inputValue={search}
        modal={isModal}
        multiple={isMultiple}
        onInputValueChange={onSearchChange}
        open={isOpen}
        readOnly={isReadOnly}
        required={isRequired}
      />
    );
  }
  return (
    <BaseSelect.Root<string, boolean>
      {...props}
      disabled={isDisabled}
      highlightItemOnHover={shouldHighlightItemOnHover}
      modal={isModal}
      multiple={isMultiple}
      open={isOpen}
      readOnly={isReadOnly}
      required={isRequired}
    />
  );
};

export interface SelectRootBaseProps<Mode extends SelectMode, Item, Value extends string = string>
  extends
    MenuItemSizing,
    Partial<SelectSettings>,
    SelectEnginePassedRootProps,
    UseSelectValueParams<Mode, Item, Value> {
  readonly children: ((state: SelectState<Mode, Item, Value>) => ReactNode) | ReactNode;
  readonly filter?: ((item: Item, search: string) => boolean) | null;
  readonly getItemLabel: (item: Item) => string;
  readonly isDefaultOpen?: boolean;
  readonly isDisabled?: boolean;
  readonly isItemDisabled?: (item: Item) => boolean;
  readonly isLoading?: boolean;
  readonly isModal?: boolean;
  readonly isOpen?: boolean;
  readonly isReadOnly?: boolean;
  readonly isRequired?: boolean;
  readonly isSearchable?: boolean;
  readonly name?: string;
  readonly onOpenChange?: (isOpen: boolean) => void;
  readonly onSearchChange?: (search: string) => void;
  readonly placeholder?: ReactNode;
  readonly renderValue?: (items: readonly Item[]) => ReactNode;
  readonly search?: string;
  readonly shouldHighlightItemOnHover?: boolean;
}

export type SelectRootProps<
  Mode extends SelectMode,
  Item,
  Value extends string = string,
> = SelectItemContent<Item> & SelectRootBaseProps<Mode, Item, Value>;

export const SelectRoot = <Mode extends SelectMode, Item, Value extends string>({
  children,
  defaultValue,
  filter,
  getItemDescription,
  getItemForValue,
  getItemIcon,
  getItemLabel,
  getItemTitle,
  getItemTrailing,
  getItemValue,
  isDefaultOpen = false,
  isDisabled,
  isItemDisabled,
  isLoading = false,
  isModal,
  isOpen,
  isOptimistic,
  isReadOnly,
  isRequired,
  isSearchable = false,
  isSelectedTinted,
  itemClassName,
  itemHeight,
  items,
  minItemHeight,
  mode,
  name,
  onChange,
  onOpenChange,
  onSearchChange,
  placeholder,
  renderItemContent,
  renderValue,
  search,
  selectionMark,
  selectionMarkSide,
  shouldCloseOnChoice,
  shouldHighlightItemOnHover,
  value,
  ...props
}: SelectRootProps<Mode, Item, Value>): ReactElement => {
  const settings = useMemo<SelectSettings>(
    () => ({
      ...SelectModeSettings[mode],
      ...pruneObject({
        isSelectedTinted,
        selectionMark,
        selectionMarkSide,
        shouldCloseOnChoice,
      }),
    }),
    [isSelectedTinted, mode, selectionMark, selectionMarkSide, shouldCloseOnChoice],
  );
  const [open, setOpen] = useInputValue<boolean>({
    defaultValue: isDefaultOpen,
    onChange: onOpenChange,
    value: isOpen,
  });
  const [query, setQuery] = useInputValue<string>({
    defaultValue: '',
    onChange: onSearchChange,
    value: search,
  });
  const {
    clear,
    engineValue,
    isMultiple,
    receive,
    selectedItems,
    toggle,
    value: currentValue,
  } = useSelectValue({
    defaultValue,
    getItemForValue,
    getItemValue,
    isOptimistic,
    items,
    mode,
    onChange,
    value,
  });
  const toEntry = useCallback(
    (item: Item): SelectEntry => ({
      content:
        renderItemContent === undefined
          ? {
              description: getItemDescription?.(item),
              icon: getItemIcon?.(item),
              title: getItemTitle?.(item) ?? getItemLabel(item),
              trailing: getItemTrailing?.(item),
            }
          : { children: renderItemContent(item) },
      id: getItemValue(item),
      isDisabled: isItemDisabled?.(item) ?? false,
      label: getItemLabel(item),
    }),
    [
      getItemDescription,
      getItemIcon,
      getItemLabel,
      getItemTitle,
      getItemTrailing,
      getItemValue,
      isItemDisabled,
      renderItemContent,
    ],
  );
  const entries = useMemo(() => {
    if (!isSearchable || filter === null) {
      return items.map(toEntry);
    }
    const matches =
      filter ?? ((item: Item, term: string) => labelMatchesSearch(getItemLabel(item), term));
    return items.flatMap(item => (matches(item, query) ? [toEntry(item)] : []));
  }, [filter, getItemLabel, isSearchable, items, query, toEntry]);
  const selectedEntries = useMemo(() => selectedItems.map(toEntry), [selectedItems, toEntry]);
  const labelsById = useMemo(
    () =>
      new Map<string, string>(
        [...items, ...selectedItems].map(item => [getItemValue(item), getItemLabel(item)]),
      ),
    [getItemLabel, getItemValue, items, selectedItems],
  );
  const commonState = useMemo<SelectCommonState<Mode, Item, Value>>(
    () => ({
      clear,
      getItemLabel,
      isDisabled: isDisabled ?? false,
      isOpen: open,
      mode,
      selectedItems,
      setIsOpen: setOpen,
      toggle,
      value: currentValue,
    }),
    [clear, currentValue, getItemLabel, isDisabled, mode, open, selectedItems, setOpen, toggle],
  );
  const searchState = useMemo<SelectSearchState>(
    () => (isSearchable ? { isSearchable, search: query, setSearch: setQuery } : { isSearchable }),
    [isSearchable, query, setQuery],
  );
  const rootContext = useMemo<SelectRootContextValue>(
    () => ({
      isOpen: open,
      isSearchable,
      placeholder,
      selectedEntries,
      state: commonState,
      valueContent:
        renderValue === undefined
          ? selectedItems.map(item => getItemLabel(item)).join(', ')
          : renderValue(selectedItems),
    }),
    [
      commonState,
      getItemLabel,
      isSearchable,
      open,
      placeholder,
      renderValue,
      selectedEntries,
      selectedItems,
    ],
  );
  const panelContext = useMemo<SelectPanelContextValue>(
    () => ({ entries, isLoading, search: searchState }),
    [entries, isLoading, searchState],
  );
  return (
    <MenuItemSettingsProvider
      itemClassName={itemClassName}
      itemHeight={itemHeight}
      minItemHeight={minItemHeight}
      selection={settings}
    >
      <SelectRootContext value={rootContext}>
        <SelectPanelContext value={panelContext}>
          <SelectEngineRoot
            {...props}
            isDisabled={isDisabled}
            isModal={isModal}
            isMultiple={isMultiple}
            isOpen={open}
            isReadOnly={isReadOnly}
            isRequired={isRequired}
            isSearchable={isSearchable}
            itemToStringLabel={id => labelsById.get(id) ?? UnnamedItemLabel}
            name={name}
            onOpenChange={(nextOpen, details) => {
              if (!nextOpen && !settings.shouldCloseOnChoice && details.reason === 'item-press') {
                return;
              }
              setOpen(nextOpen);
            }}
            onSearchChange={setQuery}
            onValueChange={(raw, details) => {
              if (
                isChangeReceived(receive(raw, details), details) &&
                isMultiple &&
                settings.shouldCloseOnChoice
              ) {
                setOpen(false);
              }
            }}
            search={query}
            shouldHighlightItemOnHover={shouldHighlightItemOnHover}
            value={engineValue}
          >
            {typeof children === 'function'
              ? children({ ...commonState, ...searchState })
              : children}
          </SelectEngineRoot>
        </SelectPanelContext>
      </SelectRootContext>
    </MenuItemSettingsProvider>
  );
};
