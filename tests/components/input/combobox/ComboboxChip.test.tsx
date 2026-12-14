import type { FC } from 'react';

import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { ComboboxChipProps } from '../../../../src/components/input/combobox/ComboboxChip';

import { Combobox, ComboboxChips } from '../../../../src/components/input/combobox/Combobox';
import { ComboboxChip } from '../../../../src/components/input/combobox/ComboboxChip';

const TestComboboxChip: FC<ComboboxChipProps> = props => (
  <Combobox defaultValue={['a']} items={['a']} multiple>
    <ComboboxChips>
      <ComboboxChip data-testid='chip' {...props}>
        a
      </ComboboxChip>
    </ComboboxChips>
  </Combobox>
);

describe('ComboboxChip', () => {
  it.each<[string, ComboboxChipProps, number]>([
    ['renders the remove button by default', {}, 1],
    ['renders the remove button when asked', { isRemoveVisible: true }, 1],
    ['leaves the remove button out when asked', { isRemoveVisible: false }, 0],
  ])('%s', (_label, props, removeButtonCount) => {
    render(<TestComboboxChip {...props} />);
    expect(
      within(screen.getByTestId('chip')).queryAllByRole('button', { hidden: true }),
    ).toHaveLength(removeButtonCount);
  });
});
