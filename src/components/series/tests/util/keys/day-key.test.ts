import { DateTime } from 'luxon';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { TimeValue } from '@example/lib/datetimes';

import { logger } from '../../../../../logger';
import { dayKey } from '../../../util/keys/day-key';
import { InvalidSeriesKey } from '../../../util/keys/invalid-series-key';

describe('dayKey', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns the same key for two instants on one day in the zone given', () => {
    const morning = Date.UTC(2026, 6, 20, 0, 0, 1);
    const night = Date.UTC(2026, 6, 20, 23, 59, 59);
    expect(dayKey(morning, 'UTC')).toBe(dayKey(night, 'UTC'));
  });

  it('returns different keys across a day boundary in the zone given', () => {
    const justBefore = Date.UTC(2026, 6, 20, 23, 59, 59);
    const justAfter = Date.UTC(2026, 6, 21, 0, 0, 1);
    expect(dayKey(justBefore, 'UTC')).not.toBe(dayKey(justAfter, 'UTC'));
  });

  it.each<[string, string, string]>([
    ['UTC', 'UTC', '2026-07-20'],
    ["the reader's zone west of UTC", 'America/Los_Angeles', '2026-07-19'],
  ])('keys an instant just past midnight UTC by the day in %s', (_label, timeZone, expected) => {
    expect(dayKey(Date.UTC(2026, 6, 20, 1, 0, 0), timeZone)).toBe(expected);
  });

  it.each<[string, TimeValue]>([
    ['epoch milliseconds', Date.UTC(2026, 6, 20, 12, 0, 0)],
    ['a Date', new Date(Date.UTC(2026, 6, 20, 12, 0, 0))],
    ['an ISO string', '2026-07-20T12:00:00.000Z'],
    ['a DateTime', DateTime.fromISO('2026-07-20T12:00:00.000Z', { zone: 'utc' })],
  ])('reads an instant spelled as %s', (_label, value) => {
    expect(dayKey(value, 'UTC')).toBe('2026-07-20');
  });

  it('formats as zero-padded YYYY-MM-DD', () => {
    expect(dayKey(Date.UTC(2026, 0, 5, 12, 0, 0), 'UTC')).toBe('2026-01-05');
  });

  it('reports an instant nothing can place and answers the invalid marker', () => {
    const error = vi.spyOn(logger, 'error').mockImplementation(() => undefined);
    expect(dayKey(Number.NaN, 'UTC')).toStrictEqual(InvalidSeriesKey);
    expect(error).toHaveBeenCalledWith(expect.stringContaining('received NaN'), {
      timeZone: 'UTC',
      value: Number.NaN,
    });
  });
});
