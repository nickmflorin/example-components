import type { Key } from 'react';

import type { SeriesGroup } from '../types';
import type { InvalidSeriesKey } from './keys/invalid-series-key';

import { isInvalidSeriesKey } from './keys/invalid-series-key';

/**
 * Defines one run of a series, carrying the key React reconciles the run's node under.
 */
export interface KeyedSeriesGroup<T, K extends Key> extends SeriesGroup<T, K> {
  /**
   * The key React reconciles the run's node under: the run's own key where it is the first run
   * opened on that key, and that key with the run's ordinal appended where an earlier run in the
   * series was already opened on it.
   *
   * The two differ because a key recurring after a different one opens a second run, and two
   * sibling nodes sharing a key are reconciled as one, so a repeat rendered under the key it shares
   * would replace the run before it rather than follow it.
   */
  readonly nodeKey: Key;
}

interface OpenSeriesGroup<T, K extends Key> extends KeyedSeriesGroup<T, K> {
  readonly items: T[];
}

/**
 * Splits a series into runs of consecutive items sharing a key, in the order the series is given.
 *
 * A key that recurs after a different one opens a second run rather than rejoining the first,
 * because putting the series in order belongs to whoever shaped the data.
 *
 * An item whose key is the invalid marker is left out of every run rather than opening one of its
 * own, because a run under a key that names nothing would put the item beside others it has no
 * claim to sit with.
 *
 * @template T The item as the caller holds it.
 * @template K The key a run is opened on.
 *
 * @param {readonly T[]} items The series, in the order it is rendered.
 * @param {(item: T) => InvalidSeriesKey | K} groupBy
 *   Reads the key an item is grouped under, or the invalid marker for an item that cannot be
 *   placed.
 *
 * @returns {KeyedSeriesGroup<T, K>[]} The runs, or an empty array for an empty series.
 */
export const seriesGroups = <T, K extends Key>(
  items: readonly T[],
  groupBy: (item: T) => InvalidSeriesKey | K,
): KeyedSeriesGroup<T, K>[] => {
  const groups: OpenSeriesGroup<T, K>[] = [];
  const runsByKey = new Map<K, number>();
  for (const item of items) {
    const key = groupBy(item);
    if (isInvalidSeriesKey(key)) {
      continue;
    }
    const open = groups.at(-1);
    if (open?.key === key) {
      open.items.push(item);
    } else {
      const runs = runsByKey.get(key) ?? 0;
      runsByKey.set(key, runs + 1);
      groups.push({
        first: item,
        items: [item],
        key,
        nodeKey: runs === 0 ? key : `${String(key)}#${runs}`,
      });
    }
  }
  return groups;
};
