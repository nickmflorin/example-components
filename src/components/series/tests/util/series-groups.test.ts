import { describe, expect, it } from 'vitest';

import { InvalidSeriesKey } from '../../util/keys/invalid-series-key';
import { seriesGroups } from '../../util/series-groups';

interface Turn {
  readonly day: string;
  readonly id: string;
}

const groupByDay = (turn: Turn): string => turn.day;

describe('seriesGroups', () => {
  it('opens a run at each change of key, keeping the items in the order given', () => {
    const turns: Turn[] = [
      { day: 'mon', id: 'a' },
      { day: 'mon', id: 'b' },
      { day: 'tue', id: 'c' },
    ];
    expect(seriesGroups(turns, groupByDay)).toStrictEqual([
      { first: turns[0], items: [turns[0], turns[1]], key: 'mon', nodeKey: 'mon' },
      { first: turns[2], items: [turns[2]], key: 'tue', nodeKey: 'tue' },
    ]);
  });

  it('opens a second run for a key that recurs after a different one', () => {
    const turns: Turn[] = [
      { day: 'mon', id: 'a' },
      { day: 'tue', id: 'b' },
      { day: 'mon', id: 'c' },
    ];
    expect(seriesGroups(turns, groupByDay).map(group => group.key)).toStrictEqual([
      'mon',
      'tue',
      'mon',
    ]);
  });

  it('keys a recurring run apart from the run that already used its key', () => {
    const turns: Turn[] = [
      { day: 'mon', id: 'a' },
      { day: 'tue', id: 'b' },
      { day: 'mon', id: 'c' },
    ];
    expect(seriesGroups(turns, groupByDay).map(group => group.nodeKey)).toStrictEqual([
      'mon',
      'tue',
      'mon#1',
    ]);
  });

  it('leaves out an item whose key cannot be computed', () => {
    const turns: Turn[] = [
      { day: 'mon', id: 'a' },
      { day: '', id: 'lost' },
      { day: 'mon', id: 'b' },
    ];
    expect(
      seriesGroups(turns, turn => (turn.day === '' ? InvalidSeriesKey : turn.day)),
    ).toStrictEqual([{ first: turns[0], items: [turns[0], turns[2]], key: 'mon', nodeKey: 'mon' }]);
  });

  it('returns no runs for an empty series', () => {
    expect(seriesGroups([], groupByDay)).toStrictEqual([]);
  });
});
