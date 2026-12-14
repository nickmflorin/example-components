import { use, useMemo } from 'react';

import type { CardContextValue } from '../context';

import { CardSettingsContext, CardStateContext } from '../context';

/**
 * Defines the options of {@link useCard}.
 */
export interface UseCardOptions<IsStrict extends boolean = boolean> {
  /**
   * Whether calling the hook outside a card throws, which it does by default; `false` returns
   * `null` instead, so a part can render with or without a card around it.
   */
  readonly strict?: IsStrict;
}

/**
 * Reads the settings and the state of the enclosing card as one value.
 *
 * The return type follows the literal passed as `strict`: the value when strict, and the value or
 * `null` when not.
 */
export function useCard(options?: UseCardOptions<true>): CardContextValue;
export function useCard(options: UseCardOptions<false>): CardContextValue | null;
export function useCard({ strict = true }: UseCardOptions = {}): CardContextValue | null {
  const settings = use(CardSettingsContext);
  const state = use(CardStateContext);
  const value = useMemo(
    () => (settings === null || state === null ? null : { ...settings, ...state }),
    [settings, state],
  );
  if (value === null && strict) {
    throw new Error('useCard was called outside a Card: render the part inside a Card.');
  }
  return value;
}
