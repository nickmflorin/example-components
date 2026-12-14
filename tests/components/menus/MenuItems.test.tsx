import type { FC, ReactElement } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { MenuItemsProps } from '../../../src/components/menus';

import {
  Menu,
  MenuEmpty,
  MenuItems,
  MenuList,
  MenuListItem,
  useMenu,
} from '../../../src/components/menus';

interface Item {
  readonly key: string;
  readonly name: string;
}

const AndrewBreck: Item = { key: 'andrew', name: 'Andrew Breck' };

const JordanAvery: Item = { key: 'jordan', name: 'Jordan Avery' };

const SimoneReyes: Item = { key: 'simone', name: 'Simone Reyes' };

const Items: readonly Item[] = [AndrewBreck, JordanAvery, SimoneReyes];

const itemKey = (item: Item): string => item.key;

const itemName = (item: Item): string => item.name;

type TestMenuItemsProps = Pick<
  MenuItemsProps<Item>,
  'empty' | 'getItemSearchText' | 'getItemValue'
>;

const QueryControl: FC = () => {
  const menu = useMenu();
  return (
    <input
      aria-label='Query'
      onChange={event => menu.setQuery(event.target.value)}
      value={menu.query}
    />
  );
};

const TestMenuItems: FC<TestMenuItemsProps> = props => (
  <Menu>
    <QueryControl />
    <MenuList>
      <MenuItems {...props} data={Items}>
        {item => <MenuListItem title={item.name} value={item.key} />}
      </MenuItems>
    </MenuList>
  </Menu>
);

const itemCaption = (item: Item): string => `Caption ${item.key}`;

const itemCount = (item: Item): string => `#${item.key.length}`;

const itemIcon = (item: Item): ReactElement => <svg data-testid={`icon-${item.key}`} />;

type TestGetterMenuItemsProps = Partial<
  Pick<
    MenuItemsProps<Item>,
    'getItemDescription' | 'getItemIcon' | 'getItemSearchText' | 'getItemTrailing'
  >
>;

const TestGetterMenuItems: FC<TestGetterMenuItemsProps> = props => (
  <Menu>
    <QueryControl />
    <MenuList>
      <MenuItems {...props} data={Items} getItemTitle={itemName} getItemValue={itemKey} />
    </MenuList>
  </Menu>
);

const typeQuery = (query: string): void => {
  fireEvent.change(screen.getByLabelText('Query'), { target: { value: query } });
};

const visibleRows = (): string[] => screen.queryAllByRole('option').map(row => row.textContent);

describe('MenuItems', () => {
  it('renders one row per item while nothing has been typed', () => {
    render(<TestMenuItems getItemSearchText={itemName} getItemValue={itemKey} />);
    expect(visibleRows()).toStrictEqual(['Andrew Breck', 'Jordan Avery', 'Simone Reyes']);
  });

  it.each<[string, string, string[]]>([
    // cspell:disable-next-line
    ['a fragment of one name', 'jord', ['Jordan Avery']],
    ['a query whose case differs from the item text', 'SIMONE', ['Simone Reyes']],
    ['a query padded with whitespace', '  breck  ', ['Andrew Breck']],
    ['a fragment every item shares', 'e', ['Andrew Breck', 'Jordan Avery', 'Simone Reyes']],
  ])('keeps the rows whose search text matches %s', (_case, query, expected) => {
    render(<TestMenuItems getItemSearchText={itemName} getItemValue={itemKey} />);
    typeQuery(query);
    expect(visibleRows()).toStrictEqual(expected);
  });

  it('renders the empty node in place of the rows when the query matches nothing', () => {
    render(
      <TestMenuItems
        empty={<MenuEmpty>No items match.</MenuEmpty>}
        getItemSearchText={itemName}
        getItemValue={itemKey}
      />,
    );
    typeQuery('zzz');
    expect(screen.getByText('No items match.')).toBeInTheDocument();
  });

  it('renders nothing when the query matches nothing and no empty node was given', () => {
    render(<TestMenuItems getItemSearchText={itemName} getItemValue={itemKey} />);
    typeQuery('zzz');
    expect(screen.getByRole('listbox')).toBeEmptyDOMElement();
  });

  it('leaves every row standing when no search text reader was given', () => {
    render(<TestMenuItems getItemValue={itemKey} />);
    typeQuery('zzz');
    expect(visibleRows()).toStrictEqual(['Andrew Breck', 'Jordan Avery', 'Simone Reyes']);
  });

  it('keys each row with the value getItemValue reads off its item', () => {
    const getItemValue = vi.fn(itemKey);
    render(<TestMenuItems getItemSearchText={itemName} getItemValue={getItemValue} />);
    expect(getItemValue.mock.calls).toStrictEqual([[AndrewBreck], [JordanAvery], [SimoneReyes]]);
  });

  it('renders one row per item from the title getter alone', () => {
    render(<TestGetterMenuItems />);
    expect(visibleRows()).toStrictEqual(['Andrew Breck', 'Jordan Avery', 'Simone Reyes']);
  });

  it('renders each getter as its own part of the row', () => {
    render(
      <TestGetterMenuItems
        getItemDescription={itemCaption}
        getItemIcon={itemIcon}
        getItemTrailing={itemCount}
      />,
    );
    const row = screen.getByRole('option', { name: /Jordan Avery/u });
    expect(row).toHaveTextContent('Jordan AveryCaption jordan#6');
    expect(row).toContainElement(screen.getByTestId('icon-jordan'));
  });

  it('keys each getter row by its value, so a chosen row is the one the item names', () => {
    render(<TestGetterMenuItems />);
    fireEvent.click(screen.getByRole('option', { name: 'Simone Reyes' }));
    expect(screen.getByRole('option', { name: 'Simone Reyes' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByRole('option', { name: 'Andrew Breck' })).toHaveAttribute(
      'aria-selected',
      'false',
    );
  });

  it('filters the rows of the getter form by the query as well', () => {
    render(<TestGetterMenuItems getItemSearchText={itemName} />);
    // cspell:disable-next-line
    typeQuery('jord');
    expect(visibleRows()).toStrictEqual(['Jordan Avery']);
  });

  it('renders nothing from the getter form when there are no items', () => {
    render(
      <Menu>
        <MenuList>
          <MenuItems data={[]} getItemTitle={itemName} getItemValue={itemKey} />
        </MenuList>
      </Menu>,
    );
    expect(screen.getByRole('listbox')).toBeEmptyDOMElement();
  });

  it('renders the empty node when the getter form has no items', () => {
    render(
      <Menu>
        <MenuList>
          <MenuItems
            data={[]}
            empty={<MenuEmpty>No items yet.</MenuEmpty>}
            getItemTitle={itemName}
            getItemValue={itemKey}
          />
        </MenuList>
      </Menu>,
    );
    expect(screen.getByText('No items yet.')).toBeInTheDocument();
  });

  it('reads a key only for the rows the query left standing', () => {
    const getItemValue = vi.fn(itemKey);
    render(<TestMenuItems getItemSearchText={itemName} getItemValue={getItemValue} />);
    getItemValue.mockClear();
    // cspell:disable-next-line
    typeQuery('jord');
    expect(getItemValue.mock.calls).toStrictEqual([[JordanAvery]]);
  });
});
