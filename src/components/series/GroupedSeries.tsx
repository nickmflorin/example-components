import type { Key, ReactElement, ReactNode } from 'react';

import type { SeriesGroup, SeriesItemContext } from './types';
import type { InvalidSeriesKey } from './util/keys/invalid-series-key';

import { Series } from './Series';
import { seriesGroups } from './util/series-groups';

export interface GroupedSeriesProps<T, K extends Key> {
  /**
   * A callback invoked once per run of consecutive items sharing a key, which renders the run and
   * is told where it sits among the runs.
   */
  readonly children: (
    group: SeriesGroup<T, K>,
    context: SeriesItemContext<SeriesGroup<T, K>>,
  ) => ReactNode;
  /**
   * A callback invoked for each item that reads the key it is grouped under, where an item whose
   * key is the invalid marker is left out of every run.
   */
  readonly groupBy: (item: T) => InvalidSeriesKey | K;
  readonly items: readonly T[];
}

export const GroupedSeries = <T, K extends Key>({
  children,
  groupBy,
  items,
}: GroupedSeriesProps<T, K>): ReactElement => (
  <Series items={seriesGroups(items, groupBy)} keyOf={group => group.nodeKey}>
    {children}
  </Series>
);
