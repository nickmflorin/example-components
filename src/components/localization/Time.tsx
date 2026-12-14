import type { ComponentProps, FC } from 'react';

import { useLocale } from 'react-intlayer';
import type { TimeFormat, TimeValue } from '@example/lib/datetimes';
import {
  DefaultTimeFormat,
  formatDateTime,
  machineReadableStamp,
  toDateTime,
} from '@example/lib/datetimes';

import { cn } from '../../lib';

export interface TimeProps extends Omit<ComponentProps<'time'>, 'dateTime'> {
  /**
   * The format the instant renders in when this element supplies its own text.
   *
   * The format is ignored when `children` are given, since the caller has then already decided what
   * the element reads.
   *
   * @default DefaultTimeFormat
   */
  readonly format?: TimeFormat;
  /**
   * The zone the instant is read in.
   *
   * Undefined leaves it in whichever zone it arrived in, which for epoch milliseconds and a `Date`
   * is the zone the process runs in, the server's rather than the reader's. A surface rendering for
   * a user wants {@link UserLocalizedTime}, which supplies theirs.
   */
  readonly timeZone?: string;
  readonly value?: null | TimeValue;
}

export const Time: FC<TimeProps> = ({
  children,
  className,
  format = DefaultTimeFormat,
  timeZone,
  value,
  ...props
}) => {
  const { locale } = useLocale();
  const instant = value === undefined || value === null ? null : toDateTime(value, timeZone);
  const text =
    children === undefined && instant !== null ? formatDateTime(instant, format, locale) : children;

  if (text === undefined) {
    return null;
  }
  return (
    <time
      {...props}
      className={cn('text-xs tabular-nums text-muted-foreground', className)}
      dateTime={machineReadableStamp(instant)}
    >
      {text}
    </time>
  );
};
