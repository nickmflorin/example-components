import type { SeriesKey } from '../../types';

/**
 * Defines the answer a key reader gives for an item that cannot be placed in the series.
 */
export interface InvalidSeriesKey {
  readonly invalid: true;
}

/**
 * Defines the answer a key reader gives for an item the series is to leave out.
 */
export const InvalidSeriesKey: InvalidSeriesKey = { invalid: true };

/**
 * Narrows a series key to the marker for an item the series leaves out.
 */
export const isInvalidSeriesKey = (key: SeriesKey): key is InvalidSeriesKey =>
  typeof key === 'object';
