import type { ReactElement, ReactNode } from 'react';

import type { MenuItemSelection } from '../../menus/items/types';
import type { Combobox as BaseCombobox } from '@base-ui/react/combobox';
import type { Select as BaseSelect } from '@base-ui/react/select';

/**
 * Defines the form in which a select is given its items' content one part at a time, each part read
 * from the item by a getter of its own.
 */
export interface SelectItemContentGetters<Item> {
  readonly getItemDescription?: (item: Item) => ReactNode;
  readonly getItemIcon?: (item: Item) => ReactNode;
  readonly getItemTitle?: (item: Item) => ReactNode;
  readonly getItemTrailing?: (item: Item) => ReactNode;
  readonly renderItemContent?: never;
}

/**
 * Defines the form in which a select is given its items' content whole, as a function returning the
 * element that fills the content region of an item's row.
 */
export interface SelectItemContentRenderer<Item> {
  readonly getItemDescription?: never;
  readonly getItemIcon?: never;
  readonly getItemTitle?: never;
  readonly getItemTrailing?: never;
  readonly renderItemContent: (item: Item) => ReactElement;
}

/**
 * Defines how a select is given its items' content, either as {@link SelectItemContentGetters} or
 * as a {@link SelectItemContentRenderer}.
 */
export type SelectItemContent<Item> =
  | SelectItemContentGetters<Item>
  | SelectItemContentRenderer<Item>;

/**
 * Defines how many items a select holds, and whether a select holding one item may be cleared.
 */
export enum SelectMode {
  Multi = 'multi',
  Single = 'single',
  SingleNullable = 'single-nullable',
}

/**
 * Resolves the value a select holds in a given mode.
 *
 * @template Mode The mode the select runs in.
 * @template Value The type of the ids that name the select's items.
 */
export type SelectValue<Mode extends SelectMode, Value> = Mode extends SelectMode.Multi
  ? readonly Value[]
  : null | Value;

/**
 * Resolves the value a select in a given mode hands its change handler when a choice changes it.
 *
 * @template Mode The mode the select runs in.
 * @template Value The type the change carries for each chosen item, either its id or its model.
 */
export type SelectChange<Mode extends SelectMode, Value> = Mode extends SelectMode.Multi
  ? readonly Value[]
  : Mode extends SelectMode.SingleNullable
    ? null | Value
    : Value;

/**
 * Defines the change details a select hands its change handler, as the Base UI engine behind the
 * select reports them.
 */
export type SelectChangeDetails =
  | BaseCombobox.Root.ChangeEventDetails
  | BaseSelect.Root.ChangeEventDetails;

/**
 * Defines the handler a select calls when its selection changes, with the chosen ids and the
 * models of those the select can name, in the same order: an id no item or stand-in names is left
 * out of the models.
 *
 * The details are `null` for a programmatic clear or toggle, because Base UI offers no public way
 * to build change details for a change none of its events caused.
 */
export type SelectChangeHandler<Mode extends SelectMode, Item, Value extends string> = (
  value: SelectChange<Mode, Value>,
  models: SelectChange<Mode, Item>,
  details: null | SelectChangeDetails,
) => void;

export interface SelectCommonState<Mode extends SelectMode, Item, Value extends string> {
  readonly clear: () => void;
  readonly getItemLabel: (item: Item) => string;
  readonly isDisabled: boolean;
  readonly isOpen: boolean;
  readonly mode: Mode;
  readonly selectedItems: readonly Item[];
  readonly setIsOpen: (isOpen: boolean) => void;
  readonly toggle: (item: Item) => void;
  readonly value: SelectValue<Mode, Value>;
}

/**
 * Defines the state of a select with its mode, item and value types erased, and without search.
 */
export interface SelectErasedState extends Omit<
  SelectCommonState<SelectMode, unknown, string>,
  'getItemLabel' | 'toggle'
> {
  /**
   * The item label reader, taking `never` because, under `strictFunctionTypes`, that is the one
   * parameter type every typed state's reader is assignable to without an assertion.
   */
  readonly getItemLabel: (item: never) => string;
  /**
   * The item toggle, taking `never` for the same reason as {@link SelectErasedState.getItemLabel}.
   */
  readonly toggle: (item: never) => void;
}

export type SelectSearchState =
  | {
      readonly isSearchable: false;
      readonly search?: never;
      readonly setSearch?: never;
    }
  | {
      readonly isSearchable: true;
      readonly search: string;
      readonly setSearch: (search: string) => void;
    };

/**
 * Defines the state a select shares with the components rendered inside it.
 */
export type SelectState<
  Mode extends SelectMode,
  Item,
  Value extends string = string,
> = SelectCommonState<Mode, Item, Value> & SelectSearchState;

/**
 * Defines how a select presents a selection in its list and responds to a choice.
 */
export interface SelectSettings extends MenuItemSelection {
  readonly shouldCloseOnChoice: boolean;
}

/**
 * Defines the value the Base UI engine behind a select holds and reports, as the ids of its chosen
 * items.
 */
export type SelectEngineValue = null | string | string[];

/**
 * Defines the outcomes a {@link SelectReceipt} distinguishes.
 */
export enum SelectReceiptKind {
  Changed = 'changed',
  Refused = 'refused',
  Unchanged = 'unchanged',
}

/**
 * Defines the outcome of a value a select's engine reported, carrying the chosen ids and the models
 * they name where it changed the selection.
 */
export type SelectReceipt<Mode extends SelectMode, Item, Value extends string> =
  | {
      readonly kind: SelectReceiptKind.Changed;
      readonly models: SelectChange<Mode, Item>;
      readonly value: SelectChange<Mode, Value>;
    }
  | { readonly kind: SelectReceiptKind.Refused; readonly models?: never; readonly value?: never }
  | { readonly kind: SelectReceiptKind.Unchanged; readonly models?: never; readonly value?: never };
