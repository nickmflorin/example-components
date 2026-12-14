import type { FC } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Menu, MenuEmpty, MenuItems, MenuList, MenuListItem, MenuSearchInput } from '..';

interface Item {
  readonly key: string;
  readonly name: string;
}

const Items: readonly Item[] = [
  { key: 'andrew', name: 'Andrew Breck' },
  { key: 'jordan', name: 'Jordan Avery' },
  { key: 'simone', name: 'Simone Reyes' },
];

const TestMenuSearchInput: FC = () => (
  <Menu>
    <MenuSearchInput label='Search items' />
    <MenuList>
      <MenuItems
        data={Items}
        empty={<MenuEmpty>No items match.</MenuEmpty>}
        getItemSearchText={item => item.name}
        getItemValue={item => item.key}
      >
        {item => <MenuListItem title={item.name} value={item.key} />}
      </MenuItems>
    </MenuList>
  </Menu>
);

const search = (query: string): void => {
  fireEvent.change(screen.getByLabelText('Search items'), { target: { value: query } });
};

const visibleRows = (): string[] => screen.queryAllByRole('option').map(row => row.textContent);

describe('MenuSearchInput', () => {
  it('leaves every row on screen before anything is typed', () => {
    render(<TestMenuSearchInput />);
    expect(visibleRows()).toStrictEqual(['Andrew Breck', 'Jordan Avery', 'Simone Reyes']);
  });

  it.each<[string, string, string[]]>([
    // cspell:disable-next-line
    ['a fragment of one name', 'jord', ['Jordan Avery']],
    ['a fragment two names share', 're', ['Andrew Breck', 'Simone Reyes']],
  ])('narrows the rows to what %s matches', (_case, query, expected) => {
    render(<TestMenuSearchInput />);
    search(query);
    expect(visibleRows()).toStrictEqual(expected);
  });

  it('leaves the menu showing its empty node when the typed query matches nothing', () => {
    render(<TestMenuSearchInput />);
    search('zzz');
    expect(screen.getByText('No items match.')).toBeInTheDocument();
  });

  it('holds the typed text, so the control renders what the menu query now is', () => {
    render(<TestMenuSearchInput />);
    // cspell:disable-next-line
    search('jord');
    // cspell:disable-next-line
    expect(screen.getByLabelText('Search items')).toHaveValue('jord');
  });
});
