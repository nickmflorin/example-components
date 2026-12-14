import type { FC } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import {
  markMenuItemPart,
  MenuItemContent,
  MenuItemPart,
} from '../../../../src/components/menus/items';

const OwnIcon: FC = () => <span data-testid='own-icon' />;
const OwnTitle: FC = () => <span data-testid='own-title'>Own title</span>;
const OwnTrailing: FC = () => <span data-testid='own-trailing'>Own trailing</span>;

markMenuItemPart(OwnIcon, MenuItemPart.Icon);
markMenuItemPart(OwnTitle, MenuItemPart.Title);
markMenuItemPart(OwnTrailing, MenuItemPart.Trailing);

describe('MenuItemContent structured form', () => {
  it('renders the icon, the title column and the trailing content on one centered line', () => {
    render(
      <MenuItemContent
        data-testid='content'
        description='Every item'
        icon={<svg data-testid='icon' />}
        title='All'
        trailing='12'
      />,
    );
    expect(screen.getByTestId('content')).toHaveClass('flex', 'min-w-0', 'items-center');
    expect(screen.getByTestId('content')).toHaveAttribute('data-slot', 'menu-item-content');
    expect(screen.getByTestId('content')).toHaveTextContent('AllEvery item12');
    expect(screen.getByTestId('content')).toContainElement(screen.getByTestId('icon'));
  });

  it('wraps the icon, title, description and trailing content in their parts', () => {
    render(
      <MenuItemContent
        description='Every item'
        icon={<svg data-testid='icon' />}
        title='All'
        trailing='12'
      />,
    );
    expect(screen.getByText('All')).toHaveClass('truncate');
    expect(screen.getByText('Every item')).toHaveClass('text-muted-foreground');
    expect(screen.getByText('12')).toHaveClass('shrink-0', 'text-muted-foreground');
    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });

  it('renders only the title where the other parts are not given', () => {
    render(<MenuItemContent data-testid='content' title='All' />);
    expect(screen.getByTestId('content')).toHaveTextContent(/^All$/);
    expect(screen.getByTestId('content')).not.toContainHTML('aria-hidden');
  });

  it('renders parts marked as their own components as given, without wrapping them again', () => {
    render(
      <MenuItemContent
        data-testid='content'
        icon={<OwnIcon />}
        title={<OwnTitle />}
        trailing={<OwnTrailing />}
      />,
    );
    expect(screen.getByTestId('content')).toContainElement(screen.getByTestId('own-icon'));
    expect(screen.getByTestId('content')).toContainElement(screen.getByTestId('own-title'));
    expect(screen.getByTestId('content')).toContainElement(screen.getByTestId('own-trailing'));
    expect(screen.getByTestId('content').innerHTML).not.toMatch(
      /truncate|aria-hidden|text-muted-foreground/u,
    );
  });

  it('lets a caller className join the region classes', () => {
    render(<MenuItemContent className='gap-4' data-testid='content' title='All' />);
    expect(screen.getByTestId('content')).toHaveClass('flex', 'gap-4');
  });
});

describe('MenuItemContent replaced form', () => {
  it('renders its children alone, with no icon, title column or trailing wrapper', () => {
    render(
      <MenuItemContent data-testid='content'>
        <span data-testid='body'>Whole body</span>
      </MenuItemContent>,
    );
    expect(screen.getByTestId('content')).toContainElement(screen.getByTestId('body'));
    expect(screen.getByTestId('content')).toHaveTextContent(/^Whole body$/);
    expect(screen.getByTestId('content')).not.toContainHTML('flex-col');
    expect(screen.getByTestId('content')).not.toContainHTML('truncate');
  });
});
