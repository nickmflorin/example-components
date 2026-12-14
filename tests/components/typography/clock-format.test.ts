import { describe, expect, it } from 'vitest';

import type { ClockPatternFormat } from '../../../src/components/typography/clock-format';

import {
  ClockFormat,
  ClockFormats,
  getClockFormatPattern,
} from '../../../src/components/typography/clock-format';

describe('ClockFormats', () => {
  it.each<[ClockPatternFormat, string]>([
    [ClockFormat.MinutesSeconds, 'm:ss'],
    [ClockFormat.PaddedMinutesSeconds, 'mm:ss'],
    [ClockFormat.HoursMinutesSeconds, 'h:mm:ss'],
  ])('maps %s to the luxon format %s', (slug, format) => {
    expect(ClockFormats[slug]).toStrictEqual({ format });
  });

  it('has an entry for every ClockFormat member but the worded one, and nothing else', () => {
    expect(Object.keys(ClockFormats).toSorted()).toStrictEqual(
      Object.values(ClockFormat)
        .filter(member => member !== ClockFormat.Worded)
        .toSorted(),
    );
  });

  it.each<[ClockPatternFormat, string]>([
    [ClockFormat.MinutesSeconds, 'm:ss'],
    [ClockFormat.PaddedMinutesSeconds, 'mm:ss'],
    [ClockFormat.HoursMinutesSeconds, 'h:mm:ss'],
  ])('reads the pattern of %s by member and by string value', (slug, pattern) => {
    expect(getClockFormatPattern(slug)).toBe(pattern);
    expect(getClockFormatPattern(`${slug}`)).toBe(pattern);
  });

  it('names the members by their slugs', () => {
    expect(Object.values(ClockFormat).toSorted()).toStrictEqual([
      'hours-minutes-seconds',
      'minutes-seconds',
      'padded-minutes-seconds',
      'worded',
    ]);
  });
});
