import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useSelectPanel } from '../../../../../src/components/input/select/hooks/use-select-panel';
import { SelectRoot } from '../../../../../src/components/input/select/SelectRoot';
import { SelectMode } from '../../../../../src/components/input/select/types';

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

const PanelReader = () => {
  const { entries, isLoading, search } = useSelectPanel();
  return (
    <p data-testid='panel'>
      {`${entries.map(entry => entry.label).join('+')}|${isLoading}|${search.isSearchable}`}
    </p>
  );
};

describe('useSelectPanel', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('throws when it renders outside a select', () => {
    expect(() => render(<PanelReader />)).toThrow('A select part rendered outside a SelectRoot.');
  });

  it.each<[string, boolean, boolean]>([
    ['loading and searchable', true, true],
    ['idle and not searchable', false, false],
  ])(
    'reads the entries, the loading flag and the search state when %s',
    (_label, isLoading, isSearchable) => {
      render(
        <SelectRoot
          getItemLabel={getItemLabel}
          getItemValue={getItemValue}
          isLoading={isLoading}
          isSearchable={isSearchable}
          items={Fruits}
          mode={SelectMode.Single}
        >
          <PanelReader />
        </SelectRoot>,
      );
      expect(screen.getByTestId('panel')).toHaveTextContent(
        `Apple+Banana|${isLoading}|${isSearchable}`,
      );
    },
  );
});
