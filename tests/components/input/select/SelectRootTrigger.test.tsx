import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { SelectRoot } from '../../../../src/components/input/select/SelectRoot';
import { SelectRootTrigger } from '../../../../src/components/input/select/SelectRootTrigger';
import { SelectMode } from '../../../../src/components/input/select/types';

interface Fruit {
  readonly id: string;
  readonly name: string;
}

const Fruits: readonly Fruit[] = [
  { id: 'apple', name: 'Apple' },
  { id: 'banana', name: 'Banana' },
];

const getItemLabel = (fruit: Fruit): string => fruit.name;
const getItemValue = (fruit: Fruit): string => fruit.id;

describe('SelectRootTrigger', () => {
  it('gives its button the id it is handed', () => {
    render(
      <SelectRoot
        getItemLabel={getItemLabel}
        getItemValue={getItemValue}
        items={Fruits}
        mode={SelectMode.Single}
      >
        <SelectRootTrigger id='fruit-trigger'>Pick a fruit</SelectRootTrigger>
      </SelectRoot>,
    );
    const trigger = screen.getByRole('combobox');
    expect(trigger).toHaveAttribute('id', 'fruit-trigger');
    expect(trigger).toHaveTextContent('Pick a fruit');
  });

  it('renders its element child as the trigger when asChild is set', () => {
    render(
      <SelectRoot
        getItemLabel={getItemLabel}
        getItemValue={getItemValue}
        items={Fruits}
        mode={SelectMode.Single}
      >
        <SelectRootTrigger asChild isNativeButton>
          <button type='button'>Custom trigger</button>
        </SelectRootTrigger>
      </SelectRoot>,
    );
    expect(screen.getByRole('combobox')).toHaveTextContent('Custom trigger');
  });
});
