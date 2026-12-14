import type { FC, ReactElement } from 'react';
import { memo } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { markMenuItemPart, MenuItemPart, MenuItemTitle } from '../../../../src/components/menus';
import { slotMenuItemPart } from '../../../../src/components/menus/items/part-marker';

const CustomTitle: FC = () => <span data-testid='custom-title'>Custom</span>;
const MemoBody: FC = () => <span data-testid='memo-title'>Memoized</span>;
const MemoizedTitle = memo(MemoBody);
const CustomIcon: FC = () => <span data-testid='custom-icon'>Icon</span>;
const UnmarkedTitle: FC = () => <span data-testid='unmarked-title'>Unmarked</span>;

markMenuItemPart(CustomTitle, MenuItemPart.Title);
markMenuItemPart(MemoizedTitle, MenuItemPart.Title);
markMenuItemPart(CustomIcon, MenuItemPart.Icon);

describe('slotMenuItemPart', () => {
  it.each<[string, ReactElement, string]>([
    ['a component marked as the title', <CustomTitle key='custom' />, 'custom-title'],
    ['a marked memoized component', <MemoizedTitle key='memo' />, 'memo-title'],
  ])('stands %s as the title, without wrapping it again', (_label, node, testId) => {
    render(
      <div data-testid='slot'>{slotMenuItemPart(node, MenuItemPart.Title, MenuItemTitle)}</div>,
    );
    expect(screen.getByTestId('slot')).toContainElement(screen.getByTestId(testId));
    expect(screen.getByTestId('slot')).not.toContainHTML('truncate');
  });

  it.each<[string, ReactElement]>([
    ['an unmarked component', <UnmarkedTitle key='unmarked' />],
    ['a component marked as another part', <CustomIcon key='icon' />],
    ['an intrinsic element', <b key='intrinsic'>Bold</b>],
  ])('wraps %s in the part', (_label, node) => {
    render(
      <div data-testid='slot'>{slotMenuItemPart(node, MenuItemPart.Title, MenuItemTitle)}</div>,
    );
    expect(screen.getByTestId('slot')).toContainHTML('truncate');
  });

  it('wraps text in the part', () => {
    render(
      <div data-testid='slot'>{slotMenuItemPart('Plain', MenuItemPart.Title, MenuItemTitle)}</div>,
    );
    expect(screen.getByText('Plain')).toHaveClass('truncate');
  });

  it.each<[string, null | undefined]>([
    ['null', null],
    ['undefined', undefined],
  ])('renders nothing for %s', (_label, node) => {
    expect(slotMenuItemPart(node, MenuItemPart.Title, MenuItemTitle)).toBeNull();
  });
});
