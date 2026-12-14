import { createContext, use } from 'react';

import type { ControlSize } from '../../../appearance/enums';

/**
 * Defines the context an input group passes its control size through, so the input inside it is
 * drawn at the group's height.
 */
export const InputGroupSizeContext = createContext<`${ControlSize}` | null>(null);

/**
 * Reads the control size of the enclosing input group.
 *
 * @throws {Error} If no input group encloses the caller.
 */
export const useInputGroupSize = (): `${ControlSize}` => {
  const size = use(InputGroupSizeContext);
  if (size === null) {
    throw new Error('An InputGroupInput has to be rendered inside an InputGroup.');
  }
  return size;
};
