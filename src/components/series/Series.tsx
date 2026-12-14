import type { ReactElement, ReactNode } from 'react';
import { Fragment } from 'react';

import type { SeriesItemContext, SeriesKey } from './types';

import { isInvalidSeriesKey } from './util/keys/invalid-series-key';

export interface SeriesProps<T> {
  /**
   * A callback invoked once per item that renders it, told where it sits in the series.
   */
  readonly children: (item: T, context: SeriesItemContext<T>) => ReactNode;
  readonly items: readonly T[];
  /**
   * A callback invoked for each item that reads the key React reconciles its node under, or the
   * invalid marker for an item the series leaves out.
   */
  readonly keyOf: (item: T) => SeriesKey;
}

/**
 * Renders a series of items through one render prop.
 *
 * The series is rendered in the order it is given, because putting it in order belongs to whoever
 * shaped the data.
 *
 * An item whose key is the invalid marker is left out before positions are assigned, so the items
 * on either side of it read as adjacent: a reader that could not place an item has already reported
 * why, and the series has nothing to say for it.
 */
export const Series = <T,>({ children, items, keyOf }: SeriesProps<T>): ReactElement => {
  const keyed = items.flatMap(item => {
    const key = keyOf(item);
    return isInvalidSeriesKey(key) ? [] : [{ item, key }];
  });
  return (
    <>
      {keyed.map(({ item, key }, index) => (
        <Fragment key={key}>
          {children(item, {
            index,
            isFirst: index === 0,
            isLast: index === keyed.length - 1,
            previous: index === 0 ? undefined : keyed.at(index - 1)?.item,
          })}
        </Fragment>
      ))}
    </>
  );
};
