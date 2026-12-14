import type { Key } from 'react';

import type { InvalidSeriesKey } from './util/keys/invalid-series-key';

/**
 * Defines what a key reader answers with: a key React reconciles under, or the marker for an item
 * the series leaves out.
 */
export type SeriesKey = InvalidSeriesKey | Key;

/**
 * Defines where an item sits in the series it is rendered from.
 */
export interface SeriesItemContext<T> {
  readonly index: number;
  readonly isFirst: boolean;
  readonly isLast: boolean;
  /**
   * The item rendered immediately before this one, or undefined for the first.
   */
  readonly previous: T | undefined;
}

/**
 * Defines one run of consecutive items sharing a key.
 */
export interface SeriesGroup<T, K extends Key> {
  /**
   * The run's opening item, which a label for the whole run is usually read off.
   */
  readonly first: T;
  readonly items: readonly T[];
  readonly key: K;
}
