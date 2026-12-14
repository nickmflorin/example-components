import { render, screen } from '@testing-library/react';
import { describe, expect, expectTypeOf, it } from 'vitest';

import type { SelectErasedState } from '../../../../../src/components/input/select/types';

import { useSelect } from '../../../../../src/components/input/select/hooks/use-select';
import { SelectRoot } from '../../../../../src/components/input/select/SelectRoot';
import { SelectMode } from '../../../../../src/components/input/select/types';

const StateReader = () => {
  const { isOpen, selectedItems } = useSelect();
  return <p data-testid='state'>{`${selectedItems.length}|${isOpen}`}</p>;
};

describe('useSelect', () => {
  it('returns the erased state of the select', () => {
    expectTypeOf(useSelect).returns.toEqualTypeOf<SelectErasedState>();
  });

  it('reads the state of the enclosing select', () => {
    render(
      <SelectRoot
        defaultValue='apple'
        getItemLabel={(name: string) => name}
        getItemValue={(name: string) => name}
        items={['apple', 'banana']}
        mode={SelectMode.Single}
      >
        <StateReader />
      </SelectRoot>,
    );
    expect(screen.getByTestId('state')).toHaveTextContent('1|false');
  });
});
