import type { FC } from 'react';

import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import type { LocaleOption } from '../../../src/components/localization';

import { LocaleSubmenu } from '../../../src/components/localization';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '../../../src/components/menus';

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

const TestLocaleMenu: FC<{ readonly onSelect: (value: string) => void }> = ({ onSelect }) => (
  <DropdownMenu>
    <DropdownMenuTrigger>Account</DropdownMenuTrigger>
    <DropdownMenuContent>
      <LocaleSubmenu
        current={english}
        label='Switch language'
        onSelect={onSelect}
        options={[english, french]}
      />
    </DropdownMenuContent>
  </DropdownMenu>
);

describe('LocaleSubmenu', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
    Element.prototype.hasPointerCapture = vi.fn(() => false);
    Element.prototype.releasePointerCapture = vi.fn();
  });

  it('opens from the keyboard with one radio item per option, current one checked', async () => {
    expect.hasAssertions();
    const user = userEvent.setup();
    render(<TestLocaleMenu onSelect={vi.fn()} />);
    await user.tab();
    await user.keyboard('{Enter}');
    const trigger = await screen.findByRole('menuitem', { name: 'Switch language: EN English' });
    expect(trigger).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(await screen.findAllByRole('menuitemradio')).toHaveLength(2);
    expect(screen.getByRole('menuitemradio', { name: /^EN/ })).toBeChecked();
    expect(screen.getByRole('menuitemradio', { name: /^FR/ })).not.toBeChecked();
  });

  it('reports the chosen locale value to onSelect', async () => {
    expect.hasAssertions();
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<TestLocaleMenu onSelect={onSelect} />);
    await user.tab();
    await user.keyboard('{Enter}');
    await user.keyboard('{ArrowRight}');
    await screen.findAllByRole('menuitemradio');
    await user.keyboard('{ArrowDown}{Enter}');
    expect(onSelect).toHaveBeenCalledExactlyOnceWith('fr');
  });
});
