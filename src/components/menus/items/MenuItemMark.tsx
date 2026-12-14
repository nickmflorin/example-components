import type { FC } from 'react';

import type { MenuItemMarkGlyphProps, MenuItemSelection } from './types';

import { MenuItemCheck } from './MenuItemCheck';
import { MenuItemCheckbox } from './MenuItemCheckbox';
import { SelectionMark, SelectionMarkSide } from './types';

const MenuItemMarkGlyphs: Record<SelectionMark, FC<MenuItemMarkGlyphProps>> = {
  [SelectionMark.Check]: MenuItemCheck,
  [SelectionMark.Checkbox]: MenuItemCheckbox,
};

/**
 * Defines the grid placement of the mark on each side of the row.
 *
 * Both sides pin `row-start-1` because CSS Grid auto-placement otherwise puts the content region
 * into the leading implicit column and wraps a mark at `col-end-1` to row 2 under the name.
 */
const MenuItemMarkSideClasses = {
  [SelectionMarkSide.End]: 'col-start-2 row-start-1',
  [SelectionMarkSide.Start]: 'col-end-1 row-start-1',
} as const satisfies Record<SelectionMarkSide, string>;

export interface MenuItemMarkProps {
  readonly isSelected: boolean;
  readonly settings: MenuItemSelection;
}

export const MenuItemMark: FC<MenuItemMarkProps> = ({ isSelected, settings }) => {
  const Glyph = MenuItemMarkGlyphs[settings.selectionMark];
  return (
    <Glyph
      className={MenuItemMarkSideClasses[settings.selectionMarkSide]}
      isSelected={isSelected}
    />
  );
};
