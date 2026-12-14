import { createContext, use } from 'react';

import type { ControlSize } from '../../../appearance/enums';

export interface SegmentedControlState {
  /**
   * Whether the control as a whole is switched off, which every segment inside it reads rather than
   * being told one by one.
   */
  readonly isDisabled: boolean;
  /**
   * Whether every segment takes an equal share of the control rather than the width its own label
   * asks for.
   */
  readonly isEqual: boolean;
  readonly isIconOnly: boolean;
  /**
   * Each segment's string label by value, since a composed segment's own label can be an element.
   */
  readonly labelsByValue: ReadonlyMap<string, string>;
  /**
   * The length of the longest label in the control, or `undefined` while the widths are not being
   * optimized.
   */
  readonly longestLabelLength?: number;
  /**
   * The handler invoked when a segment is pressed, or undefined where the segments navigate.
   */
  readonly onValueChange?: (value: string) => void;
  readonly size: `${ControlSize}`;
  /**
   * The value of the segment that is selected, or undefined while none is.
   */
  readonly value?: string;
}

const SegmentedControlContext = createContext<null | SegmentedControlState>(null);

export const SegmentedControlProvider = SegmentedControlContext;

/**
 * Reads the control a segment belongs to.
 *
 * @throws {Error} If the segment is rendered outside a segmented control.
 */
export const useSegmentedControl = (): SegmentedControlState => {
  const state = use(SegmentedControlContext);
  if (state === null) {
    throw new Error('A segment has to be rendered inside a SegmentedControl.');
  }
  return state;
};
