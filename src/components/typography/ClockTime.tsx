import type { FC } from 'react';

import { Duration } from 'luxon';

import type { ClockFormat, ClockPatternFormat } from './clock-format';
import type { TextSpanProps } from './TextSpan';
import type { DurationLikeObject } from 'luxon';

import { markPhrasingContent } from '../../lib';

import { getClockFormatPattern } from './clock-format';
import { TextSpan } from './TextSpan';

export type ClockTimeValue = Duration | DurationLikeObject;

export type ClockTimeProps = (TextSpanProps extends infer Props
  ? Props extends unknown
    ? Omit<Props, 'text'>
    : never
  : never) & {
  /**
   * The duration to show, with a negative one clamped to zero.
   */
  readonly value: ClockTimeValue;
} & (
    | {
        /**
         * The format the clock face is written in, chosen from {@link ClockPatternFormat}.
         *
         * @default 'minutes-seconds'
         */
        readonly format?: `${ClockPatternFormat}`;
        readonly locale?: never;
      }
    | { readonly format: `${ClockFormat.Worded}`; readonly locale: string }
  );

type ClockTimeFormat = NonNullable<ClockTimeProps['format']>;

const faceOf = (duration: Duration, format: ClockTimeFormat): string => {
  switch (format) {
    case 'hours-minutes-seconds':
    case 'minutes-seconds':
    case 'padded-minutes-seconds':
      return duration.toFormat(getClockFormatPattern(format));
    case 'worded': {
      const wholeMinutes = duration.shiftTo('minutes').mapUnits(Math.round);
      return (
        wholeMinutes.toMillis() === 0
          ? wholeMinutes
          : wholeMinutes.shiftTo('hours', 'minutes').removeZeros()
      ).toHuman({ unitDisplay: 'short' });
    }
  }
};

export const ClockTime: FC<ClockTimeProps> = ({
  format = 'minutes-seconds',
  locale,
  value,
  ...props
}) => (
  <TextSpan
    {...props}
    text={faceOf(
      Duration.fromMillis(Math.max(0, Duration.fromDurationLike(value).toMillis()), { locale }),
      format,
    )}
  />
);

markPhrasingContent(ClockTime);
