import type { FC } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { MenuListItemProps, MenuProps } from '..';

import { Menu, MenuList, MenuListItem } from '..';

type TestMenuListItemProps = Pick<MenuListItemProps, 'onClick'> &
  Pick<MenuProps, 'onChange' | 'value'>;

const TestMenuListItem: FC<TestMenuListItemProps> = ({ onClick, ...props }) => (
  <Menu {...props}>
    <MenuList>
      <MenuListItem onClick={onClick} title='No item' value={null} />
      <MenuListItem title='Andrew Breck' value='andrew' />
      <MenuListItem title='Jordan Avery' value='jordan' />
    </MenuList>
  </Menu>
);

describe('MenuListItem', () => {
  it.each<[string, null | string, string]>([
    ['a row standing for a value', 'andrew', 'Andrew Breck'],
    ['the row standing for no selection', null, 'No item'],
  ])('marks %s selected from the menu value alone', (_case, value, selected) => {
    render(<TestMenuListItem value={value} />);
    expect(screen.getByRole('option', { name: selected })).toHaveAttribute('aria-selected', 'true');
  });

  it('marks a row the menu value does not name as unselected', () => {
    render(<TestMenuListItem value='andrew' />);
    expect(screen.getByRole('option', { name: 'Jordan Avery' })).toHaveAttribute(
      'aria-selected',
      'false',
    );
  });

  it('shows a check on the selected row and on no other', () => {
    render(<TestMenuListItem value='andrew' />);
    expect(screen.getByRole('option', { name: 'Andrew Breck' })).toContainHTML('lucide-check');
    expect(screen.getByRole('option', { name: 'Jordan Avery' })).not.toContainHTML('lucide-check');
    expect(screen.getByRole('option', { name: 'No item' })).not.toContainHTML('lucide-check');
  });

  it('renders the structured parts of a row, with the check after them', () => {
    render(
      <Menu value='andrew'>
        <MenuList>
          <MenuListItem
            description='Decision science'
            icon={<svg data-testid='icon' />}
            title='Andrew Breck'
            trailing='3'
            value='andrew'
          />
        </MenuList>
      </Menu>,
    );
    const row = screen.getByRole('option', { name: /Andrew Breck/u });
    expect(row).toHaveTextContent('Andrew BreckDecision science3');
    expect(row).toContainElement(screen.getByTestId('icon'));
    expect(row).toContainHTML('lucide-check');
  });

  it('renders a single element child in place of the structured content', () => {
    render(
      <Menu>
        <MenuList>
          <MenuListItem value='andrew'>
            <span data-testid='region'>Whole region</span>
          </MenuListItem>
        </MenuList>
      </Menu>,
    );
    expect(screen.getByRole('option', { name: 'Whole region' })).toContainElement(
      screen.getByTestId('region'),
    );
  });

  it('sets its rows in the shared item frame', () => {
    render(<TestMenuListItem />);
    expect(screen.getByRole('option', { name: 'Andrew Breck' })).toHaveClass(
      'text-xs-plus',
      'py-2',
      'text-left',
    );
  });

  it('tints the selected row and no other', () => {
    render(<TestMenuListItem value='andrew' />);
    expect(screen.getByRole('option', { name: 'Andrew Breck' })).toHaveClass('bg-primary/10');
    expect(screen.getByRole('option', { name: 'Jordan Avery' })).not.toHaveClass('bg-primary/10');
  });

  it('merges the caller className and forwards the remaining button props', () => {
    render(
      <Menu>
        <MenuList>
          <MenuListItem className='w-64' id='row' title='Andrew Breck' value='andrew' />
        </MenuList>
      </Menu>,
    );
    const row = screen.getByRole('option', { name: 'Andrew Breck' });
    expect(row).toHaveClass('w-64');
    expect(row).toHaveAttribute('id', 'row');
  });

  it('reports the row value to the menu when the row is clicked', () => {
    const onChange = vi.fn();
    render(<TestMenuListItem onChange={onChange} />);
    fireEvent.click(screen.getByRole('option', { name: 'Jordan Avery' }));
    expect(onChange).toHaveBeenCalledWith('jordan');
  });

  it('moves an uncontrolled selection onto the row that was clicked', () => {
    render(<TestMenuListItem />);
    fireEvent.click(screen.getByRole('option', { name: 'Jordan Avery' }));
    expect(screen.getByRole('option', { name: 'Jordan Avery' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('selects the null row, which is how a menu expresses having no selection', () => {
    const onChange = vi.fn();
    render(<TestMenuListItem onChange={onChange} value='andrew' />);
    fireEvent.click(screen.getByRole('option', { name: 'No item' }));
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it("runs the caller's own onClick alongside the selection it reports", () => {
    const onChange = vi.fn();
    const onClick = vi.fn();
    render(<TestMenuListItem onChange={onChange} onClick={onClick} />);
    fireEvent.click(screen.getByRole('option', { name: 'No item' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(null);
  });
});
