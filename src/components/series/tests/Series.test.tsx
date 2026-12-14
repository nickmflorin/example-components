import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Series } from '../Series';
import { InvalidSeriesKey } from '../util/keys/invalid-series-key';

interface Turn {
  readonly id: string;
}

const Turns: Turn[] = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

describe('Series', () => {
  it('renders every item in the order given, keyed without the render prop keying it', () => {
    render(
      <ul>
        <Series items={Turns} keyOf={turn => turn.id}>
          {turn => <li>{turn.id}</li>}
        </Series>
      </ul>,
    );
    expect(screen.getAllByRole('listitem').map(item => item.textContent)).toStrictEqual([
      'a',
      'b',
      'c',
    ]);
  });

  it('tells each item where it sits and what came before it', () => {
    render(
      <ul>
        <Series items={Turns} keyOf={turn => turn.id}>
          {(turn, { index, isFirst, isLast, previous }) => (
            <li>{[turn.id, index, isFirst, isLast, previous?.id ?? '-'].join(' ')}</li>
          )}
        </Series>
      </ul>,
    );
    expect(screen.getAllByRole('listitem').map(item => item.textContent)).toStrictEqual([
      'a 0 true false -',
      'b 1 false false a',
      'c 2 false true b',
    ]);
  });

  it('leaves out an item whose key is invalid, so its neighbors sit beside each other', () => {
    render(
      <ul>
        <Series items={Turns} keyOf={turn => (turn.id === 'b' ? InvalidSeriesKey : turn.id)}>
          {(turn, { index, isLast, previous }) => (
            <li>{[turn.id, index, isLast, previous?.id ?? '-'].join(' ')}</li>
          )}
        </Series>
      </ul>,
    );
    expect(screen.getAllByRole('listitem').map(item => item.textContent)).toStrictEqual([
      'a 0 false -',
      'c 1 true a',
    ]);
  });

  it('renders nothing for an empty series', () => {
    render(
      <ul data-testid='list'>
        <Series items={[]} keyOf={(turn: Turn) => turn.id}>
          {turn => <li>{turn.id}</li>}
        </Series>
      </ul>,
    );
    expect(screen.getByTestId('list')).toBeEmptyDOMElement();
  });
});
