import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Menu, MenuList, MenuListItem } from '../../../src/components/menus';

describe('Menu', () => {
  it('renders its children inside a frame marked as the menu', () => {
    render(<Menu>Roster</Menu>);
    expect(screen.getByText('Roster')).toHaveAttribute('data-slot', 'menu');
  });

  it('merges the caller className onto the frame', () => {
    render(<Menu className='w-64' data-testid='menu' />);
    expect(screen.getByTestId('menu')).toHaveClass('w-64');
  });

  it('forwards the remaining DOM props onto the frame', () => {
    render(<Menu data-testid='menu' id='roster-menu' />);
    expect(screen.getByTestId('menu')).toHaveAttribute('id', 'roster-menu');
  });

  it('draws a check at the end of the selected row and of no other row', () => {
    render(
      <Menu defaultValue='andrew'>
        <MenuList>
          <MenuListItem title='Andrew Breck' value='andrew' />
          <MenuListItem title='Jordan Avery' value='jordan' />
        </MenuList>
      </Menu>,
    );
    expect(screen.getByRole('option', { name: 'Andrew Breck' })).toContainHTML('lucide-check');
    expect(screen.getByRole('option', { name: 'Andrew Breck' })).toContainHTML('col-start-2');
    expect(screen.getByRole('option', { name: 'Jordan Avery' })).not.toContainHTML('lucide-check');
    expect(screen.getByRole('option', { name: 'Jordan Avery' })).toContainHTML('col-start-2');
  });

  it('moves the check onto the row that is chosen', () => {
    render(
      <Menu>
        <MenuList>
          <MenuListItem title='Andrew Breck' value='andrew' />
          <MenuListItem title='Jordan Avery' value='jordan' />
        </MenuList>
      </Menu>,
    );
    fireEvent.click(screen.getByRole('option', { name: 'Jordan Avery' }));
    expect(screen.getByRole('option', { name: 'Jordan Avery' })).toContainHTML('lucide-check');
    expect(screen.getByRole('option', { name: 'Andrew Breck' })).not.toContainHTML('lucide-check');
  });

  it('hands its selection props to the provider the rows beneath it read', () => {
    render(
      <Menu defaultValue='andrew'>
        <MenuList>
          <MenuListItem title='Andrew Breck' value='andrew' />
        </MenuList>
      </Menu>,
    );
    expect(screen.getByRole('option', { name: 'Andrew Breck' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });
});
