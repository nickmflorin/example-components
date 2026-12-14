/**
 * Defines the formats a clock face can be written in.
 *
 * Luxon has no duration presets, so without a closed set the prop accepted any string.
 */
export enum ClockFormat {
  HoursMinutesSeconds = 'hours-minutes-seconds',
  MinutesSeconds = 'minutes-seconds',
  PaddedMinutesSeconds = 'padded-minutes-seconds',
  Worded = 'worded',
}

/**
 * Defines the clock formats written through a Luxon duration pattern.
 *
 * The worded format has no pattern, because Luxon's `toHuman` words a duration for a locale rather
 * than from a pattern.
 */
export type ClockPatternFormat = Exclude<ClockFormat, ClockFormat.Worded>;

export const ClockFormats = {
  [ClockFormat.HoursMinutesSeconds]: { format: 'h:mm:ss' },
  [ClockFormat.MinutesSeconds]: { format: 'm:ss' },
  [ClockFormat.PaddedMinutesSeconds]: { format: 'mm:ss' },
} as const satisfies Record<ClockPatternFormat, { readonly format: string }>;

/**
 * Resolves the entry {@link ClockFormats} holds for a {@link ClockPatternFormat}.
 *
 * @template T The format, which narrows the result to that member's entry.
 */
export type ClockFormatModel<T extends `${ClockPatternFormat}` = `${ClockPatternFormat}`> =
  (typeof ClockFormats)[Extract<ClockPatternFormat, T>];

/**
 * Resolves the Luxon duration pattern a {@link ClockPatternFormat} writes a clock face in.
 *
 * @template T The format, which narrows the result to that member's pattern.
 */
export type ClockFormatPattern<T extends `${ClockPatternFormat}` = `${ClockPatternFormat}`> =
  ClockFormatModel<T>['format'];

/**
 * Resolves the Luxon duration pattern a {@link ClockPatternFormat} writes a clock face in, typed as
 * that member's own pattern where the caller passes one member.
 *
 * @template T The format, which narrows the return to that member's pattern.
 */
export const getClockFormatPattern = <T extends `${ClockPatternFormat}`>(
  format: T,
): ClockFormatPattern<T> => {
  const models: {
    readonly [K in `${ClockPatternFormat}`]: { readonly format: ClockFormatPattern<K> };
  } = ClockFormats;
  return models[format].format;
};
