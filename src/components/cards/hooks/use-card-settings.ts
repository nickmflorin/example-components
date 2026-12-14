import { use } from 'react';

import type { UseCardOptions } from './use-card';
import type { CardSettingsValue } from '../context';

import { CardSettingsContext } from '../context';

/**
 * Reads only the fixed settings of the enclosing card.
 *
 * The return type follows the literal passed as `strict`, as it does for {@link useCard}.
 */
export function useCardSettings(options?: UseCardOptions<true>): CardSettingsValue;
export function useCardSettings(options: UseCardOptions<false>): CardSettingsValue | null;
export function useCardSettings({ strict = true }: UseCardOptions = {}): CardSettingsValue | null {
  const settings = use(CardSettingsContext);
  if (settings === null && strict) {
    throw new Error('useCardSettings was called outside a Card: render the part inside a Card.');
  }
  return settings;
}
