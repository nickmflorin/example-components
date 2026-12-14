import { getDefaultNormalizer, render, screen } from '@testing-library/react';
import { Duration } from 'luxon';
import { describe, expect, it } from 'vitest';

import type { ClockPatternFormat } from '../../../src/components/typography/clock-format';
import type { DurationLikeObject } from 'luxon';

import { ClockTime } from '../../../src/components/typography';

const GermanFiveMinutes = new Intl.NumberFormat('de', {
  style: 'unit',
  unit: 'minute',
  unitDisplay: 'short',
}).format(5);

describe('ClockTime', () => {
  it.each<[string, number, string]>([
    ['zero', 0, '0:00'],
    ['a negative value, clamped to zero', -5, '0:00'],
    ['seconds under a minute', 7, '0:07'],
    ['minutes and seconds', 161, '2:41'],
    ['an hour, with no hours field', 3600, '60:00'],
    ['a fraction, truncated', 59.9, '0:59'],
  ])('reads %s (%s seconds) as %s in the default m:ss face', (_label, seconds, face) => {
    render(<ClockTime data-testid='clock' value={{ seconds }} />);
    expect(screen.getByTestId('clock')).toHaveTextContent(new RegExp(`^${face}$`));
  });

  it('accepts a luxon Duration as the value', () => {
    render(<ClockTime data-testid='clock' value={Duration.fromObject({ seconds: 161 })} />);
    expect(screen.getByTestId('clock')).toHaveTextContent(/^2:41$/);
  });

  it('accepts a duration object with several units as the value', () => {
    render(<ClockTime data-testid='clock' value={{ minutes: 2, seconds: 5 }} />);
    expect(screen.getByTestId('clock')).toHaveTextContent(/^2:05$/);
  });

  it.each<[`${ClockPatternFormat}`, number, string]>([
    ['minutes-seconds', 65, '1:05'],
    ['minutes-seconds', 3725, '62:05'],
    ['padded-minutes-seconds', 65, '01:05'],
    ['padded-minutes-seconds', 3725, '62:05'],
    ['hours-minutes-seconds', 65, '0:01:05'],
    ['hours-minutes-seconds', 3725, '1:02:05'],
  ])('writes the %s face of %s seconds as %s', (format, seconds, face) => {
    render(<ClockTime data-testid='clock' format={format} value={{ seconds }} />);
    expect(screen.getByTestId('clock')).toHaveTextContent(new RegExp(`^${face}$`));
  });

  it.each<[string, DurationLikeObject, string]>([
    ['minutes alone, with no zero hours', { minutes: 30 }, '30 min'],
    ['exactly one hour, as hours alone', { minutes: 60 }, '1 hr'],
    ['an hour and a half', { minutes: 90 }, '1 hr, 30 min'],
    ['no time at all, as zero minutes', { minutes: 0 }, '0 min'],
    ['half a minute over, rounded up to the next minute', { seconds: 90 }, '2 min'],
    ['under half a minute, rounded down to zero minutes', { seconds: 29 }, '0 min'],
    ['seconds short of an hour, rounded up to one hour', { seconds: 3599 }, '1 hr'],
  ])('writes %s in the worded format', (_label, value, text) => {
    render(<ClockTime data-testid='clock' format='worded' locale='en' value={value} />);
    expect(screen.getByTestId('clock')).toHaveTextContent(new RegExp(`^${text}$`));
  });

  it('names the worded units in the locale it is given', () => {
    render(<ClockTime data-testid='clock' format='worded' locale='de' value={{ minutes: 5 }} />);
    expect(
      screen.getByText(GermanFiveMinutes, {
        normalizer: getDefaultNormalizer({ collapseWhitespace: false }),
      }),
    ).toBe(screen.getByTestId('clock'));
  });

  it('renders a span that carries a caller className and span props', () => {
    render(
      <ClockTime className='extra' data-testid='clock' title='Time left' value={{ seconds: 1 }} />,
    );
    expect(screen.getByTestId('clock').tagName).toBe('SPAN');
    expect(screen.getByTestId('clock')).toHaveClass('extra');
    expect(screen.getByTestId('clock')).toHaveAttribute('title', 'Time left');
  });

  it('renders the face inside the element it is given as a child, with no extra span', () => {
    render(
      <ClockTime asChild value={{ seconds: 161 }}>
        <p data-testid='clock' role='timer' />
      </ClockTime>,
    );
    expect(screen.getByTestId('clock').tagName).toBe('P');
    expect(screen.getByRole('timer')).toBe(screen.getByTestId('clock'));
    expect(screen.getByText('2:41')).toBe(screen.getByTestId('clock'));
  });
});
