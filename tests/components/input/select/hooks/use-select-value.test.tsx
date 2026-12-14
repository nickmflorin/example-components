import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { UseSelectValueParams } from '../../../../../src/components/input/select/hooks/use-select-value';
import type { SelectChangeDetails } from '../../../../../src/components/input/select/types';

import { useSelectValue } from '../../../../../src/components/input/select/hooks/use-select-value';
import { SelectMode } from '../../../../../src/components/input/select/types';

interface Fruit {
  readonly id: string;
  readonly name: string;
}

const apple: Fruit = { id: 'apple', name: 'Apple' };
const banana: Fruit = { id: 'banana', name: 'Banana' };
const cherry: Fruit = { id: 'cherry', name: 'Cherry' };
const fruits: readonly Fruit[] = [apple, banana, cherry];

const getItemValue = (fruit: Fruit): string => fruit.id;

const baseParams = { getItemValue, items: fruits } as const;

const details: SelectChangeDetails = {
  allowPropagation: vi.fn(),
  cancel: vi.fn(),
  event: new Event('change'),
  isCanceled: false,
  isPropagationAllowed: false,
  reason: 'none',
  trigger: undefined,
};

describe('useSelectValue single mode', () => {
  it('sets the chosen id and reports it with its model through onChange', () => {
    const onChange = vi.fn();
    const { result } = renderHook(() =>
      useSelectValue<SelectMode.Single, Fruit, string>({
        ...baseParams,
        mode: SelectMode.Single,
        onChange,
      }),
    );
    act(() => {
      result.current.receive('banana', details);
    });
    expect(result.current.value).toBe(banana.id);
    expect(result.current.selectedItems).toStrictEqual([banana]);
    expect(result.current.engineValue).toBe('banana');
    expect(onChange).toHaveBeenCalledExactlyOnceWith(banana.id, banana, details);
  });

  it('keeps the selected id when it is chosen again, without calling onChange', () => {
    const onChange = vi.fn();
    const { result } = renderHook(() =>
      useSelectValue<SelectMode.Single, Fruit, string>({
        ...baseParams,
        defaultValue: apple.id,
        mode: SelectMode.Single,
        onChange,
      }),
    );
    let receipt: ReturnType<typeof result.current.receive> | undefined;
    act(() => {
      receipt = result.current.receive('apple', details);
    });
    expect(receipt).toStrictEqual({ kind: 'unchanged' });
    expect(result.current.value).toBe(apple.id);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('refuses a deselection and keeps the value', () => {
    const { result } = renderHook(() =>
      useSelectValue<SelectMode.Single, Fruit, string>({
        ...baseParams,
        defaultValue: apple.id,
        mode: SelectMode.Single,
      }),
    );
    let receipt: ReturnType<typeof result.current.receive> | undefined;
    act(() => {
      receipt = result.current.receive(null, details);
    });
    expect(receipt).toStrictEqual({ kind: 'refused' });
    expect(result.current.value).toBe(apple.id);
  });
});

describe('useSelectValue single-nullable mode', () => {
  it('keeps the selected id, and reports nothing, when it is chosen again', () => {
    const onChange = vi.fn();
    const { result } = renderHook(() =>
      useSelectValue<SelectMode.SingleNullable, Fruit, string>({
        ...baseParams,
        defaultValue: apple.id,
        mode: SelectMode.SingleNullable,
        onChange,
      }),
    );
    act(() => {
      result.current.receive('apple', details);
    });
    expect(result.current.value).toBe(apple.id);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('starts empty as null and sets a chosen id', () => {
    const { result } = renderHook(() =>
      useSelectValue<SelectMode.SingleNullable, Fruit, string>({
        ...baseParams,
        mode: SelectMode.SingleNullable,
      }),
    );
    expect(result.current.value).toBeNull();
    act(() => {
      result.current.receive('cherry', details);
    });
    expect(result.current.value).toBe(cherry.id);
  });
});

describe('useSelectValue multi mode', () => {
  it('holds an array of ids and adds a chosen id to it', () => {
    const onChange = vi.fn();
    const { result } = renderHook(() =>
      useSelectValue<SelectMode.Multi, Fruit, string>({
        ...baseParams,
        defaultValue: [apple.id],
        mode: SelectMode.Multi,
        onChange,
      }),
    );
    expect(result.current.value).toStrictEqual([apple.id]);
    act(() => {
      result.current.receive(['apple', 'banana'], details);
    });
    expect(result.current.value).toStrictEqual([apple.id, banana.id]);
    expect(onChange).toHaveBeenCalledExactlyOnceWith(
      [apple.id, banana.id],
      [apple, banana],
      details,
    );
  });

  it('removes a chosen id that was already a member', () => {
    const { result } = renderHook(() =>
      useSelectValue<SelectMode.Multi, Fruit, string>({
        ...baseParams,
        defaultValue: [apple.id, banana.id],
        mode: SelectMode.Multi,
      }),
    );
    act(() => {
      result.current.receive(['banana'], details);
    });
    expect(result.current.value).toStrictEqual([banana.id]);
  });

  it('starts as an empty array without a default', () => {
    const { result } = renderHook(() =>
      useSelectValue<SelectMode.Multi, Fruit, string>({ ...baseParams, mode: SelectMode.Multi }),
    );
    expect(result.current.value).toStrictEqual([]);
    expect(result.current.isMultiple).toBe(true);
    expect(result.current.engineValue).toStrictEqual([]);
  });
});

describe('useSelectValue clear', () => {
  it('empties a multi value and reports an empty array with no change details', () => {
    const onChange = vi.fn();
    const { result } = renderHook(() =>
      useSelectValue<SelectMode.Multi, Fruit, string>({
        ...baseParams,
        defaultValue: [apple.id, banana.id],
        mode: SelectMode.Multi,
        onChange,
      }),
    );
    act(() => {
      result.current.clear();
    });
    expect(result.current.value).toStrictEqual([]);
    expect(onChange).toHaveBeenCalledExactlyOnceWith([], [], null);
  });

  it('sets a single-nullable value to null and reports null with no change details', () => {
    const onChange = vi.fn();
    const { result } = renderHook(() =>
      useSelectValue<SelectMode.SingleNullable, Fruit, string>({
        ...baseParams,
        defaultValue: apple.id,
        mode: SelectMode.SingleNullable,
        onChange,
      }),
    );
    act(() => {
      result.current.clear();
    });
    expect(result.current.value).toBeNull();
    expect(onChange).toHaveBeenCalledExactlyOnceWith(null, null, null);
  });

  it('does nothing in single mode', () => {
    const onChange = vi.fn();
    const { result } = renderHook(() =>
      useSelectValue<SelectMode.Single, Fruit, string>({
        ...baseParams,
        defaultValue: apple.id,
        mode: SelectMode.Single,
        onChange,
      }),
    );
    act(() => {
      result.current.clear();
    });
    expect(result.current.value).toBe(apple.id);
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('useSelectValue toggle', () => {
  it('adds an item to a multi value that lacks it', () => {
    const onChange = vi.fn();
    const { result } = renderHook(() =>
      useSelectValue<SelectMode.Multi, Fruit, string>({
        ...baseParams,
        defaultValue: [apple.id],
        mode: SelectMode.Multi,
        onChange,
      }),
    );
    act(() => {
      result.current.toggle(banana);
    });
    expect(result.current.value).toStrictEqual([apple.id, banana.id]);
    expect(onChange).toHaveBeenCalledExactlyOnceWith([apple.id, banana.id], [apple, banana], null);
  });

  it('removes an item from a multi value that holds it', () => {
    const onChange = vi.fn();
    const { result } = renderHook(() =>
      useSelectValue<SelectMode.Multi, Fruit, string>({
        ...baseParams,
        defaultValue: [apple.id, banana.id],
        mode: SelectMode.Multi,
        onChange,
      }),
    );
    act(() => {
      result.current.toggle(apple);
    });
    expect(result.current.value).toStrictEqual([banana.id]);
    expect(onChange).toHaveBeenCalledExactlyOnceWith([banana.id], [banana], null);
  });

  it('picks the item in single mode and reports it', () => {
    const onChange = vi.fn();
    const { result } = renderHook(() =>
      useSelectValue<SelectMode.Single, Fruit, string>({
        ...baseParams,
        defaultValue: apple.id,
        mode: SelectMode.Single,
        onChange,
      }),
    );
    act(() => {
      result.current.toggle(cherry);
    });
    expect(result.current.value).toBe(cherry.id);
    expect(onChange).toHaveBeenCalledExactlyOnceWith(cherry.id, cherry, null);
  });

  it('changes nothing in single mode when the item is already chosen', () => {
    const onChange = vi.fn();
    const { result } = renderHook(() =>
      useSelectValue<SelectMode.Single, Fruit, string>({
        ...baseParams,
        defaultValue: apple.id,
        mode: SelectMode.Single,
        onChange,
      }),
    );
    act(() => {
      result.current.toggle(apple);
    });
    expect(result.current.value).toBe(apple.id);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('picks the item in single-nullable mode and reports it', () => {
    const onChange = vi.fn();
    const { result } = renderHook(() =>
      useSelectValue<SelectMode.SingleNullable, Fruit, string>({
        ...baseParams,
        defaultValue: apple.id,
        mode: SelectMode.SingleNullable,
        onChange,
      }),
    );
    act(() => {
      result.current.toggle(banana);
    });
    expect(result.current.value).toBe(banana.id);
    expect(onChange).toHaveBeenCalledExactlyOnceWith(banana.id, banana, null);
  });

  it('keeps the item in single-nullable mode when it is already chosen', () => {
    const onChange = vi.fn();
    const { result } = renderHook(() =>
      useSelectValue<SelectMode.SingleNullable, Fruit, string>({
        ...baseParams,
        defaultValue: apple.id,
        mode: SelectMode.SingleNullable,
        onChange,
      }),
    );
    act(() => {
      result.current.toggle(apple);
    });
    expect(result.current.value).toBe(apple.id);
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('useSelectValue controlled and uncontrolled', () => {
  it('follows a controlled value and reports a choice without changing it itself', () => {
    const onChange = vi.fn();
    const { rerender, result } = renderHook(
      (props: UseSelectValueParams<SelectMode.Single, Fruit, string>) => useSelectValue(props),
      { initialProps: { ...baseParams, mode: SelectMode.Single, onChange, value: apple.id } },
    );
    act(() => {
      result.current.receive('banana', details);
    });
    expect(onChange).toHaveBeenCalledExactlyOnceWith(banana.id, banana, details);
    expect(result.current.value).toBe(apple.id);
    rerender({ ...baseParams, mode: SelectMode.Single, onChange, value: banana.id });
    expect(result.current.value).toBe(banana.id);
  });

  it('shows a controlled choice at once when it is optimistic', () => {
    const { result } = renderHook(() =>
      useSelectValue<SelectMode.Single, Fruit, string>({
        ...baseParams,
        isOptimistic: true,
        mode: SelectMode.Single,
        value: apple.id,
      }),
    );
    act(() => {
      result.current.receive('banana', details);
    });
    expect(result.current.value).toBe(banana.id);
  });

  it('starts from defaultValue and manages its own value when uncontrolled', () => {
    const { result } = renderHook(() =>
      useSelectValue<SelectMode.Single, Fruit, string>({
        ...baseParams,
        defaultValue: cherry.id,
        mode: SelectMode.Single,
      }),
    );
    expect(result.current.value).toBe(cherry.id);
    act(() => {
      result.current.receive('apple', details);
    });
    expect(result.current.value).toBe(apple.id);
  });
});

describe('useSelectValue models for ids', () => {
  it('leaves out of selectedItems an id no item, earlier choice or resolver carries', () => {
    const { result } = renderHook(() =>
      useSelectValue<SelectMode.Multi, Fruit, string>({
        ...baseParams,
        mode: SelectMode.Multi,
        value: [apple.id, 'durian'],
      }),
    );
    expect(result.current.selectedItems).toStrictEqual([apple]);
  });

  it('resolves an id the items lack through getItemForValue', () => {
    const durian: Fruit = { id: 'durian', name: 'Durian' };
    const { result } = renderHook(() =>
      useSelectValue<SelectMode.Multi, Fruit, string>({
        ...baseParams,
        getItemForValue: id => (id === durian.id ? durian : undefined),
        mode: SelectMode.Multi,
        value: [apple.id, durian.id],
      }),
    );
    expect(result.current.selectedItems).toStrictEqual([apple, durian]);
  });

  it('prefers the items over getItemForValue for an id both carry', () => {
    const { result } = renderHook(() =>
      useSelectValue<SelectMode.Single, Fruit, string>({
        ...baseParams,
        getItemForValue: id => ({ id, name: 'Stand-in' }),
        mode: SelectMode.Single,
        value: apple.id,
      }),
    );
    expect(result.current.selectedItems).toStrictEqual([apple]);
  });
});

describe('useSelectValue wrong-shaped raw values', () => {
  it.each<[string, SelectMode, null | string | string[]]>([
    ['an array in single mode', SelectMode.Single, ['apple']],
    ['an array in single-nullable mode', SelectMode.SingleNullable, ['apple']],
    ['a string in multi mode', SelectMode.Multi, 'apple'],
    ['null in multi mode', SelectMode.Multi, null],
  ])('throws a TypeError for %s', (_label, mode, raw) => {
    const { result } = renderHook(() => useSelectValue({ ...baseParams, mode }));
    expect(() => result.current.receive(raw, details)).toThrow(TypeError);
  });

  it('throws a TypeError for an id that names no known item', () => {
    const { result } = renderHook(() =>
      useSelectValue<SelectMode.Single, Fruit, string>({ ...baseParams, mode: SelectMode.Single }),
    );
    expect(() => result.current.receive('durian', details)).toThrow(TypeError);
  });
});
