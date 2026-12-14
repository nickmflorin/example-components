import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type * as BaseSelectModule from '@base-ui/react/select';

import { Select } from '../../../../src/components/input/select/Select';
import { SelectMode } from '../../../../src/components/input/select/types';

interface Engine {
  props: BaseSelectModule.Select.Root.Props<string, boolean> | null;
}

const engine = vi.hoisted((): Engine => ({ props: null }));

vi.mock('@base-ui/react/select', async importOriginal => {
  const original = await importOriginal<typeof BaseSelectModule>();

  const Root = (props: BaseSelectModule.Select.Root.Props<string, boolean>) => {
    engine.props = props;
    return <original.Select.Root<string, boolean> {...props} />;
  };
  return { ...original, Select: { ...original.Select, Root } };
});

interface Fruit {
  readonly id: string;
  readonly name: string;
}

const apple: Fruit = { id: 'apple', name: 'Apple' };
const Fruits: readonly Fruit[] = [apple, { id: 'banana', name: 'Banana' }];

const getItemLabel = (fruit: Fruit): string => fruit.name;
const getItemValue = (fruit: Fruit): string => fruit.id;

describe('SelectRoot engine changes', () => {
  it('cancels a deselection the engine reports in single mode and keeps the value', () => {
    const onChange = vi.fn();
    const cancel = vi.fn();
    render(
      <Select
        defaultValue={apple.id}
        getItemLabel={getItemLabel}
        getItemValue={getItemValue}
        items={Fruits}
        mode={SelectMode.Single}
        onChange={onChange}
      />,
    );
    act(() => {
      engine.props?.onValueChange?.(null, {
        allowPropagation: vi.fn(),
        cancel,
        event: new Event('change'),
        isCanceled: false,
        isPropagationAllowed: false,
        reason: 'none',
        trigger: undefined,
      });
    });
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('combobox')).toHaveTextContent('Apple');
  });
});

describe('SelectRoot searchable labels', () => {
  it('shows the selected label of a searchable single select', () => {
    render(
      <Select
        defaultValue={apple.id}
        getItemLabel={getItemLabel}
        getItemValue={getItemValue}
        isSearchable
        items={Fruits}
        mode={SelectMode.Single}
        placeholder='Pick a fruit'
      />,
    );
    expect(screen.getByRole('combobox')).toHaveTextContent('Apple');
  });

  it('shows the placeholder of a searchable select holding an id no item names', () => {
    render(
      <Select
        getItemLabel={getItemLabel}
        getItemValue={getItemValue}
        isSearchable
        items={Fruits}
        mode={SelectMode.Single}
        placeholder='Pick a fruit'
        value='durian'
      />,
    );
    expect(screen.getByRole('combobox')).toHaveTextContent('Pick a fruit');
  });
});
