import type { FC, ReactNode } from 'react';

import { describe, expect, it } from 'vitest';

import {
  stripItemEstimates,
  stripItemLabels,
  stripItemPropsOf,
} from '../../../../src/components/strips/util/item-estimates';

interface TestItemProps {
  readonly count?: number;
  readonly icon?: string;
  readonly label?: ReactNode;
  readonly value?: string;
}

const TestItem: FC<TestItemProps> = () => null;

describe('stripItemPropsOf', () => {
  it('returns the props of each element child and skips the rest', () => {
    expect(
      stripItemPropsOf([
        'text',
        null,
        <TestItem key='a' label='Alpha' value='a' />,
        <TestItem count={2} key='b' />,
      ]),
    ).toStrictEqual([{ label: 'Alpha', value: 'a' }, { count: 2 }]);
  });

  it('returns nothing for no children', () => {
    expect(stripItemPropsOf(undefined)).toStrictEqual([]);
  });
});

describe('stripItemEstimates', () => {
  it('reads count, icon and a string label off each item', () => {
    expect(
      stripItemEstimates([{ count: 4, icon: 'x', label: 'Alpha' }, { label: 'Be' }], {
        labels: [],
      }),
    ).toStrictEqual([
      { hasCount: true, hasIcon: true, labelLength: 5 },
      { hasCount: false, hasIcon: false, labelLength: 2 },
    ]);
  });

  it('treats a zero count as a count', () => {
    expect(stripItemEstimates([{ count: 0, label: 'Saved' }], { labels: [] })).toStrictEqual([
      { hasCount: true, hasIcon: false, labelLength: 5 },
    ]);
  });

  it('takes the matching entry of labels for an item whose label is not a string', () => {
    expect(
      stripItemEstimates([{ label: <b>Alpha</b> }, {}], { labels: ['Alpha', 'Gamma!'] }),
    ).toStrictEqual([
      { hasCount: false, hasIcon: false, labelLength: 5 },
      { hasCount: false, hasIcon: false, labelLength: 6 },
    ]);
  });

  it('prefers the matching entry of labels over a string label', () => {
    expect(stripItemEstimates([{ label: 'Hi' }], { labels: ['Reading'] })).toStrictEqual([
      { hasCount: false, hasIcon: false, labelLength: 7 },
    ]);
  });

  it('falls back to a string label for an item that labels has no entry for', () => {
    expect(
      stripItemEstimates([{ label: 'Hi' }, { label: 'Hello' }], { labels: ['Reading'] }),
    ).toStrictEqual([
      { hasCount: false, hasIcon: false, labelLength: 7 },
      { hasCount: false, hasIcon: false, labelLength: 5 },
    ]);
  });

  it('measures a label of zero when there is neither a label nor a matching entry', () => {
    expect(stripItemEstimates([{}], { labels: [] })).toStrictEqual([
      { hasCount: false, hasIcon: false, labelLength: 0 },
    ]);
  });
});

describe('stripItemLabels', () => {
  it('maps each item value to the matching entry of labels or else its string label', () => {
    expect(
      stripItemLabels(
        [
          { label: 'Saved', value: 'saved' },
          { label: <b>Reading</b>, value: 'reading' },
          { label: 'Artifacts', value: 'artifacts' },
        ],
        { labels: ['Saved items', 'Reading list'] },
      ),
    ).toStrictEqual(
      new Map([
        ['saved', 'Saved items'],
        ['reading', 'Reading list'],
        ['artifacts', 'Artifacts'],
      ]),
    );
  });

  it('leaves out an item with no string value or no label', () => {
    expect(
      stripItemLabels([{ label: 'No value' }, { value: 'unlabelled' }], { labels: [] }),
    ).toStrictEqual(new Map());
  });
});
