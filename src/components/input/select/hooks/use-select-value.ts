import { useCallback, useMemo, useState } from 'react';

import type {
  SelectChange,
  SelectChangeDetails,
  SelectChangeHandler,
  SelectEngineValue,
  SelectReceipt,
  SelectValue,
} from '../types';

import { useInputValue } from '../../hooks/use-input-value';
import { SelectMode, SelectReceiptKind } from '../types';

interface SelectReceiveOptions<Item, Value extends string> {
  readonly currentIds: readonly Value[];
  readonly modelOf: (id: Value) => Item | undefined;
  readonly valueOf: (raw: string) => Value;
}

interface SelectModeAdapter<Mode extends SelectMode> {
  readonly engineValueOf: (ids: readonly string[]) => SelectEngineValue;
  readonly isMultiple: boolean;
  readonly listOf: <Member>(
    value: SelectChange<Mode, Member> | SelectValue<Mode, Member>,
  ) => readonly Member[];
  readonly receive: <Item, Value extends string>(
    raw: SelectEngineValue,
    options: SelectReceiveOptions<Item, Value>,
  ) => SelectReceipt<Mode, Item, Value>;
  readonly toggledValueOf: (ids: readonly string[], id: string) => SelectEngineValue;
  readonly valueOf: <Value>(ids: readonly Value[]) => SelectValue<Mode, Value>;
}

const unexpectedEngineValue = (expected: string, raw: SelectEngineValue): TypeError =>
  new TypeError(
    `A select expected ${expected} from its engine, and received ${JSON.stringify(raw)}.`,
  );

const knownModelsOf = <Item, Value extends string>(
  ids: readonly Value[],
  modelOf: (id: Value) => Item | undefined,
): readonly Item[] =>
  ids.flatMap(id => {
    const model = modelOf(id);
    return model === undefined ? [] : [model];
  });

const chosenModelOf = <Item, Value extends string>(
  id: Value,
  modelOf: (id: Value) => Item | undefined,
): Item => {
  const model = modelOf(id);
  /* istanbul ignore next -- receive passes only an id an item names, the held id returning first */
  if (model === undefined) {
    throw new TypeError(
      `A select's engine chose the id ${JSON.stringify(id)}, which names no item it knows.`,
    );
  }
  return model;
};

const listOfSingle = <Member>(value: Member | null): readonly Member[] =>
  value === null ? [] : [value];

const valueOfSingle = <Value>(ids: readonly Value[]): null | Value => ids.at(0) ?? null;

const engineValueOfSingle = (ids: readonly string[]): null | string => ids.at(0) ?? null;

const toggledValueOfSingle = (_ids: readonly string[], id: string): string => id;

const SelectModeAdapters: { readonly [Mode in SelectMode]: SelectModeAdapter<Mode> } = {
  [SelectMode.Multi]: {
    engineValueOf: ids => [...ids],
    isMultiple: true,
    listOf: <Member>(value: readonly Member[]): readonly Member[] => value,
    receive: <Item, Value extends string>(
      raw: SelectEngineValue,
      { modelOf, valueOf }: SelectReceiveOptions<Item, Value>,
    ): SelectReceipt<SelectMode.Multi, Item, Value> => {
      if (!Array.isArray(raw)) {
        throw unexpectedEngineValue('an array of ids', raw);
      }
      const ids = raw.map(valueOf);
      return { kind: SelectReceiptKind.Changed, models: knownModelsOf(ids, modelOf), value: ids };
    },
    toggledValueOf: (ids, id) =>
      ids.includes(id) ? ids.filter(chosenId => chosenId !== id) : [...ids, id],
    valueOf: <Value>(ids: readonly Value[]): readonly Value[] => ids,
  },
  [SelectMode.Single]: {
    engineValueOf: engineValueOfSingle,
    isMultiple: false,
    listOf: listOfSingle,
    receive: <Item, Value extends string>(
      raw: SelectEngineValue,
      { currentIds, modelOf, valueOf }: SelectReceiveOptions<Item, Value>,
    ): SelectReceipt<SelectMode.Single, Item, Value> => {
      if (Array.isArray(raw)) {
        throw unexpectedEngineValue('one id', raw);
      }
      if (raw === null) {
        return { kind: SelectReceiptKind.Refused };
      }
      if (raw === currentIds.at(0)) {
        return { kind: SelectReceiptKind.Unchanged };
      }
      const id = valueOf(raw);
      return { kind: SelectReceiptKind.Changed, models: chosenModelOf(id, modelOf), value: id };
    },
    toggledValueOf: toggledValueOfSingle,
    valueOf: valueOfSingle,
  },
  [SelectMode.SingleNullable]: {
    engineValueOf: engineValueOfSingle,
    isMultiple: false,
    listOf: listOfSingle,
    receive: <Item, Value extends string>(
      raw: SelectEngineValue,
      { currentIds, modelOf, valueOf }: SelectReceiveOptions<Item, Value>,
    ): SelectReceipt<SelectMode.SingleNullable, Item, Value> => {
      if (Array.isArray(raw)) {
        throw unexpectedEngineValue('one id or null', raw);
      }
      if (raw === null) {
        return { kind: SelectReceiptKind.Changed, models: null, value: null };
      }
      if (raw === currentIds.at(0)) {
        return { kind: SelectReceiptKind.Unchanged };
      }
      const id = valueOf(raw);
      return { kind: SelectReceiptKind.Changed, models: chosenModelOf(id, modelOf), value: id };
    },
    toggledValueOf: toggledValueOfSingle,
    valueOf: valueOfSingle,
  },
};

/**
 * Defines what {@link useSelectValue} holds a select's value from: its mode, its items and the
 * ids a caller controls or seeds.
 */
export interface UseSelectValueParams<Mode extends SelectMode, Item, Value extends string> {
  readonly defaultValue?: SelectValue<Mode, Value>;
  /**
   * The stand-in model for a held id that neither the items nor an earlier choice names. Absent,
   * such an id stays selected with no model and no label.
   *
   * A stored id can name a record the current items lack, such as one removed since it was chosen
   * or one chosen before the items load, and only the caller knows how to stand in for it.
   */
  readonly getItemForValue?: (value: Value) => Item | undefined;
  readonly getItemValue: (item: Item) => Value;
  readonly isOptimistic?: boolean;
  readonly items: readonly Item[];
  readonly mode: Mode;
  readonly onChange?: SelectChangeHandler<Mode, Item, Value>;
  readonly value?: SelectValue<Mode, Value>;
}

/**
 * Defines a select's value as {@link useSelectValue} holds it, as the caller's ids, the models they
 * name and the value its engine works in, with the actions that change it.
 */
export interface SelectValueState<Mode extends SelectMode, Item, Value extends string> {
  readonly clear: () => void;
  readonly engineValue: SelectEngineValue;
  readonly isMultiple: boolean;
  readonly receive: (
    raw: SelectEngineValue,
    details: null | SelectChangeDetails,
  ) => SelectReceipt<Mode, Item, Value>;
  readonly selectedItems: readonly Item[];
  readonly toggle: (item: Item) => void;
  readonly value: SelectValue<Mode, Value>;
}

/**
 * Tracks a select's value in a given mode, controlled or uncontrolled, and applies each value its
 * Base UI engine reports and each clear or toggle a caller asks for.
 */
export const useSelectValue = <Mode extends SelectMode, Item, Value extends string>({
  defaultValue,
  getItemForValue,
  getItemValue,
  isOptimistic,
  items,
  mode,
  onChange,
  value,
}: UseSelectValueParams<Mode, Item, Value>): SelectValueState<Mode, Item, Value> => {
  const adapter = SelectModeAdapters[mode];
  const [chosen, setChosen] = useState<ReadonlyMap<Value, Item>>(() => new Map());
  const [ids, setIds] = useInputValue<readonly Value[]>({
    defaultValue: defaultValue === undefined ? [] : adapter.listOf(defaultValue),
    isOptimistic,
    value: value === undefined ? undefined : adapter.listOf(value),
  });
  const modelsById = useMemo(
    () =>
      new Map<Value, Item>([...chosen, ...items.map(item => [getItemValue(item), item] as const)]),
    [chosen, getItemValue, items],
  );
  const valuesById = useMemo(
    () => new Map<string, Value>([...ids, ...items.map(getItemValue)].map(id => [id, id] as const)),
    [getItemValue, ids, items],
  );
  const modelOf = useCallback(
    (id: Value): Item | undefined => modelsById.get(id) ?? getItemForValue?.(id),
    [getItemForValue, modelsById],
  );
  const valueOf = useCallback(
    (raw: string): Value => {
      const id = valuesById.get(raw);
      if (id === undefined) {
        throw new TypeError(
          `A select's engine reported the id ${JSON.stringify(raw)}, which names no item it knows.`,
        );
      }
      return id;
    },
    [valuesById],
  );
  const selectedItems = useMemo(() => knownModelsOf(ids, modelOf), [ids, modelOf]);
  const receive = useCallback(
    (
      raw: SelectEngineValue,
      details: null | SelectChangeDetails,
    ): SelectReceipt<Mode, Item, Value> => {
      const receipt = adapter.receive(raw, { currentIds: ids, modelOf, valueOf });
      switch (receipt.kind) {
        case SelectReceiptKind.Changed: {
          setChosen(
            previous =>
              new Map([
                ...previous,
                ...adapter
                  .listOf(receipt.models)
                  .map(model => [getItemValue(model), model] as const),
              ]),
          );
          setIds(adapter.listOf(receipt.value));
          onChange?.(receipt.value, receipt.models, details);
          return receipt;
        }
        case SelectReceiptKind.Refused:
        case SelectReceiptKind.Unchanged:
          return receipt;
      }
    },
    [adapter, getItemValue, ids, modelOf, onChange, setIds, valueOf],
  );
  const clear = useCallback(() => {
    receive(adapter.engineValueOf([]), null);
  }, [adapter, receive]);
  const toggle = useCallback(
    (item: Item) => {
      receive(adapter.toggledValueOf(ids, getItemValue(item)), null);
    },
    [adapter, getItemValue, ids, receive],
  );
  return useMemo(
    () => ({
      clear,
      engineValue: adapter.engineValueOf(ids),
      isMultiple: adapter.isMultiple,
      receive,
      selectedItems,
      toggle,
      value: adapter.valueOf(ids),
    }),
    [adapter, clear, ids, receive, selectedItems, toggle],
  );
};
