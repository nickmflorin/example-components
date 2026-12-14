import type { ComponentProps } from 'react';

import type { SelectionProps } from './types';

/**
 * Defines the props a control's selected state is read from.
 */
export type SelectionSource = Pick<
  ComponentProps<'button'>,
  'aria-expanded' | 'aria-pressed' | 'aria-selected'
> &
  SelectionProps;

/**
 * Resolves whether a control is selected, from its selection prop or its ARIA states.
 *
 * React types those ARIA states as `Booleanish`, so a caller may pass the string `'true'` for one.
 */
export const isSelectedFrom = ({
  'aria-expanded': ariaExpanded,
  'aria-pressed': ariaPressed,
  'aria-selected': ariaSelected,
  isSelected,
}: SelectionSource): boolean =>
  [isSelected, ariaExpanded, ariaPressed, ariaSelected].some(
    value => value === true || value === 'true',
  );
