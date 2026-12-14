import type { TimeValue } from '@example/lib/datetimes';
import { toDateTime } from '@example/lib/datetimes';

import { logger } from '../../../../logger';

import { InvalidSeriesKey } from './invalid-series-key';

/**
 * Returns the `YYYY-MM-DD` key of the calendar day an instant falls on in the zone given, or the
 * invalid marker when the instant is one nothing can place.
 *
 * The key is read in the reader's zone rather than UTC, because a divider beside it names the day
 * in that zone. In any other zone, an item from late one evening would sit under a divider naming
 * the morning after.
 *
 * An unplaceable instant is a defect in one item's data, and a throw would take the whole series
 * down for it, so the invalid marker is returned and the series leaves the item out.
 *
 * @param {TimeValue} value The instant, in whichever spelling the caller holds.
 * @param {string} timeZone The IANA zone the reader is in.
 *
 * @returns {InvalidSeriesKey | string}
 *   The day as an ISO date, or the invalid marker when nothing can place the instant.
 */
export const dayKey = (value: TimeValue, timeZone: string): InvalidSeriesKey | string => {
  const day = toDateTime(value, timeZone)?.toISODate();
  if (day === undefined) {
    logger.error(`Expected an instant for a day key, received ${String(value)}.`, {
      timeZone,
      value,
    });
    return InvalidSeriesKey;
  }
  return day;
};
