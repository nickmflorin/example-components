import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { SelectRoot } from '../../../../src/components/input/select/SelectRoot';
import { SelectValueLabel } from '../../../../src/components/input/select/SelectValueLabel';
import { SelectMode } from '../../../../src/components/input/select/types';

interface Fruit {
  readonly id: string;
  readonly name: string;
}

const Fruits: readonly Fruit[] = [
  { id: 'apple', name: 'Apple' },
  { id: 'banana', name: 'Banana' },
  { id: 'cherry', name: 'Cherry' },
];

const getItemLabel = (fruit: Fruit): string => fruit.name;
const getItemValue = (fruit: Fruit): string => fruit.id;

describe('SelectValueLabel', () => {
  it('renders the labels of the selection joined by commas by default', () => {
    render(
      <SelectRoot
        defaultValue={['apple', 'cherry']}
        getItemLabel={getItemLabel}
        getItemValue={getItemValue}
        items={Fruits}
        mode={SelectMode.Multi}
      >
        <p data-testid='label'>
          <SelectValueLabel />
        </p>
      </SelectRoot>,
    );
    expect(screen.getByTestId('label')).toHaveTextContent('Apple, Cherry');
  });

  it("renders the selection through the root's renderValue", () => {
    render(
      <SelectRoot
        defaultValue={['apple', 'cherry']}
        getItemLabel={getItemLabel}
        getItemValue={getItemValue}
        items={Fruits}
        mode={SelectMode.Multi}
        renderValue={items => `${items.length} chosen`}
      >
        <p data-testid='label'>
          <SelectValueLabel />
        </p>
      </SelectRoot>,
    );
    expect(screen.getByTestId('label')).toHaveTextContent('2 chosen');
  });
});
