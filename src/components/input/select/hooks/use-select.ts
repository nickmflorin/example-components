import type { SelectErasedState } from '../types';

import { useSelectRoot } from '../context';

/**
 * Reads the state of the select a component renders inside, in the erased form
 * {@link SelectErasedState} describes.
 *
 * @throws {Error} Where the component renders outside a {@link SelectRoot}.
 */
export const useSelect = (): SelectErasedState => {
  const { state } = useSelectRoot();
  return state;
};
