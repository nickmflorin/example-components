import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { GroupedSeries } from '../GroupedSeries';

interface Turn {
  readonly day: string;
  readonly id: string;
}

const Turns: Turn[] = [
  { day: 'mon', id: 'a' },
  { day: 'mon', id: 'b' },
  { day: 'tue', id: 'c' },
];

const RecurringTurns: Turn[] = [
  { day: 'mon', id: 'a' },
  { day: 'tue', id: 'b' },
  { day: 'mon', id: 'c' },
];

describe('GroupedSeries', () => {
  it('renders one node per run, handing each run its key, its opening item and its items', () => {
    render(
      <ul>
        <GroupedSeries groupBy={turn => turn.day} items={Turns}>
          {group => (
            <li>
              {[group.key, group.first.id, group.items.map(turn => turn.id).join('')].join(' ')}
            </li>
          )}
        </GroupedSeries>
      </ul>,
    );
    expect(screen.getAllByRole('listitem').map(item => item.textContent)).toStrictEqual([
      'mon a ab',
      'tue c c',
    ]);
  });

  it('tells each run where it sits among the runs', () => {
    render(
      <ul>
        <GroupedSeries groupBy={turn => turn.day} items={Turns}>
          {(group, { isFirst, isLast, previous }) => (
            <li>{[group.key, isFirst, isLast, previous?.key ?? '-'].join(' ')}</li>
          )}
        </GroupedSeries>
      </ul>,
    );
    expect(screen.getAllByRole('listitem').map(item => item.textContent)).toStrictEqual([
      'mon true false -',
      'tue false true mon',
    ]);
  });

  it('renders a node per run when a key recurs, keyed so React reconciles them apart', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    render(
      <ul>
        <GroupedSeries groupBy={turn => turn.day} items={RecurringTurns}>
          {group => <li>{[group.key, group.first.id].join(' ')}</li>}
        </GroupedSeries>
      </ul>,
    );
    expect(screen.getAllByRole('listitem').map(item => item.textContent)).toStrictEqual([
      'mon a',
      'tue b',
      'mon c',
    ]);
    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });
});
