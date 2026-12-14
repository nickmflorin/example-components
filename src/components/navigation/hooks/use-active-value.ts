import { useCallback, useState } from 'react';

interface UseActiveValueParameters {
  readonly defaultValue?: string;
  readonly value?: string;
}

export interface ActiveValueState {
  /**
   * The value of the item that is active, or null when no item on the rail is.
   */
  readonly activeValue: null | string;
  /**
   * A callback invoked once the reader picks an item.
   */
  readonly select: (value: string) => void;
}

/**
 * Defines the item the reader picked, alongside the incoming {@link UseActiveValueParameters.value}
 * it was picked against.
 *
 * Storing the two together is what makes the pick optimistic without an effect: it stands in for
 * the incoming value while that value is still catching up, and is discarded the moment the
 * incoming value moves to anything else, so a back navigation is not overridden by a stale pick.
 */
interface OptimisticValue {
  /**
   * The incoming value the pick was made against, which is what the pick is discarded on.
   */
  readonly against: string | undefined;
  /**
   * The value of the item the reader picked.
   */
  readonly value: string;
}

/**
 * Resolves which item on a navigation rail is active, from a controlled value, an uncontrolled
 * default, or the reader's own most recent pick.
 *
 * A controlled value derived from the URL only settles once the navigation completes, so the pick
 * takes precedence over it until it does. An uncontrolled surface passes no value at all, which
 * leaves the pick in charge permanently.
 *
 * The value is a plain `string` here rather than a rail's own value type, because this is the half
 * of the rail that mirrors the DOM. Reporting a selection to a consumer is the item's job, where
 * the exact type is still in hand.
 */
export const useActiveValue = ({
  defaultValue,
  value,
}: UseActiveValueParameters): ActiveValueState => {
  const [optimisticValue, setOptimisticValue] = useState<null | OptimisticValue>(null);
  const [previousValue, setPreviousValue] = useState<string | undefined>(value);

  const hasValueMoved = previousValue !== value;
  if (hasValueMoved) {
    setPreviousValue(value);
    if (optimisticValue !== null) {
      setOptimisticValue(null);
    }
  }

  const pick = hasValueMoved ? null : optimisticValue;
  const activeValue =
    pick !== null && pick.against === value ? pick.value : (value ?? defaultValue ?? null);

  const select = useCallback(
    (next: string) => setOptimisticValue({ against: value, value: next }),
    [value],
  );
  return { activeValue, select };
};
