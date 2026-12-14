import { fireEvent, render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import type { LocaleOption } from '../../../src/components/localization';

import { LocaleSelect } from '../../../src/components/localization';

const english: LocaleOption = {
  code: 'EN',
  dir: 'ltr',
  englishName: 'English',
  name: 'English',
  value: 'en',
};

const french: LocaleOption = {
  code: 'FR',
  dir: 'ltr',
  englishName: 'French',
  name: 'Français',
  value: 'fr',
};

describe('LocaleSelect', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
    Element.prototype.hasPointerCapture = vi.fn(() => false);
    Element.prototype.releasePointerCapture = vi.fn();
  });

  it('names the trigger by the label, shows the current option and keeps root props', () => {
    render(
      <LocaleSelect
        current={french}
        data-testid='picker'
        label='Switch language'
        onSelect={vi.fn()}
        options={[english, french]}
      />,
    );
    expect(screen.getByRole('combobox', { name: 'Switch language' })).toHaveTextContent(
      'FRFrançais',
    );
    expect(screen.getByTestId('picker')).toContainElement(screen.getByRole('combobox'));
  });

  it('lists every option and reports the chosen value to onSelect', () => {
    const onSelect = vi.fn();
    render(
      <LocaleSelect
        current={english}
        label='Switch language'
        onSelect={onSelect}
        options={[english, french]}
      />,
    );
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowDown' });
    expect(screen.getAllByRole('option')).toHaveLength(2);
    fireEvent.click(screen.getByRole('option', { name: /^FR/ }));
    expect(onSelect).toHaveBeenCalledExactlyOnceWith('fr');
  });
});
