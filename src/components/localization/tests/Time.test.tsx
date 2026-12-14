import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { TimeValue } from '@example/lib/datetimes';

import { Time } from '../Time';

const Instant = '2026-08-19T10:00:00.000Z';

const InstantMs = Date.parse(Instant);

describe('Time', () => {
  it.each<[string, TimeValue]>([
    ['epoch milliseconds', InstantMs],
    ['an ISO string', Instant],
    ['a Date', new Date(InstantMs)],
  ])('formats %s when it supplies its own text', (_label, value) => {
    render(<Time timeZone='UTC' value={value} />);
    expect(screen.getByText('Aug 19, 2026')).toBeInTheDocument();
  });

  it('reads the instant in the zone it is given', () => {
    render(<Time timeZone='America/Los_Angeles' value='2026-08-20T02:00:00.000Z' />);
    expect(screen.getByText('Aug 19, 2026')).toBeInTheDocument();
  });

  it('renders the format it is given rather than the default', () => {
    render(<Time format='yyyy-MM-dd' timeZone='UTC' value={InstantMs} />);
    expect(screen.getByText('2026-08-19')).toBeInTheDocument();
  });

  it('carries the instant in a datetime attribute a machine reader can parse', () => {
    render(<Time timeZone='UTC' value={InstantMs} />);
    expect(screen.getByText('Aug 19, 2026')).toHaveAttribute('dateTime', Instant);
  });

  it('reads the children rather than the value when both are given', () => {
    render(
      <Time timeZone='UTC' value={InstantMs}>
        earlier today
      </Time>,
    );
    expect(screen.getByText('earlier today')).toBeInTheDocument();
  });

  it('still stamps the value it did not render, so the element stays machine-readable', () => {
    render(
      <Time timeZone='UTC' value={InstantMs}>
        earlier today
      </Time>,
    );
    expect(screen.getByText('earlier today')).toHaveAttribute('dateTime', Instant);
  });

  it('wraps children with no attribute when there is no value to stamp', () => {
    render(<Time>earlier today</Time>);
    expect(screen.getByText('earlier today')).not.toHaveAttribute('dateTime');
  });

  it('wraps children with no attribute when the value is one nothing can place', () => {
    render(<Time value={Number.NaN}>earlier today</Time>);
    expect(screen.getByText('earlier today')).not.toHaveAttribute('dateTime');
  });

  it.each<[string, null | TimeValue | undefined]>([
    ['there is no value at all', undefined],
    ['the value is null', null],
    ['the value is milliseconds that are not a number', Number.NaN],
    ['the value is a string that is not ISO', 'the nineteenth of August'],
  ])('renders nothing when it has no children and %s', (_label, value) => {
    const { container } = render(<Time timeZone='UTC' value={value} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('passes the rest of its props onto the element', () => {
    render(<Time className='text-xs' data-testid='stamp' timeZone='UTC' value={InstantMs} />);
    expect(screen.getByTestId('stamp')).toHaveClass('text-xs');
  });
});
