import type { FC } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { ComboboxInputProps } from '../../../../src/components/input/combobox/ComboboxInput';

import { Combobox } from '../../../../src/components/input/combobox/Combobox';
import { ComboboxInput } from '../../../../src/components/input/combobox/ComboboxInput';

const TestComboboxInput: FC<ComboboxInputProps> = props => (
  <Combobox defaultValue='a' items={['a']}>
    <ComboboxInput placeholder='Search...' {...props} />
  </Combobox>
);

describe('ComboboxInput', () => {
  it.each<[string, ComboboxInputProps, boolean]>([
    ['renders the trigger by default', {}, true],
    ['leaves the trigger out when asked', { isTriggerVisible: false }, false],
  ])('%s', (_label, props, isTriggerRendered) => {
    render(<TestComboboxInput {...props} />);
    expect(
      screen
        .queryAllByRole('button', { hidden: true })
        .some(button => button.getAttribute('aria-haspopup') === 'listbox'),
    ).toBe(isTriggerRendered);
  });

  it.each<[string, ComboboxInputProps, boolean]>([
    ['leaves the clear control out by default', {}, false],
    ['renders the clear control when asked', { isClearVisible: true }, true],
  ])('%s', (_label, props, isClearRendered) => {
    render(<TestComboboxInput {...props} />);
    expect(
      screen
        .queryAllByRole('button', { hidden: true })
        .some(button => button.getAttribute('data-slot') === 'combobox-clear'),
    ).toBe(isClearRendered);
  });
});
