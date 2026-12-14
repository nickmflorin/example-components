import { describe, expect, it } from 'vitest';

import {
  findShownTabElements,
  findShownTabValues,
  findTabElements,
  indexOfTabValue,
  isSlideWithinDistance,
  measureTab,
} from '../geometry';

const buildRail = (...values: readonly string[]): HTMLElement => {
  const list = document.createElement('div');
  list.innerHTML = values
    .map(value => `<button data-slot="tab" data-value="${value}"></button>`)
    .join('');
  list.insertAdjacentHTML('beforeend', '<span data-value="decoration"></span>');
  return list;
};

describe('findTabElements', () => {
  it('collects the tabs in document order and ignores everything else in the rail', () => {
    const tabs = findTabElements(buildRail('saved', 'reading'));
    expect(tabs.map(tab => tab.dataset.value)).toStrictEqual(['saved', 'reading']);
  });
});

describe('findShownTabElements', () => {
  it('leaves out a tab that is not displayed, keeping document order', () => {
    const list = buildRail('saved', 'reading', 'artifacts');
    document.body.append(list);
    findTabElements(list)[1].style.display = 'none';
    expect(findShownTabElements(list).map(tab => tab.dataset.value)).toStrictEqual([
      'saved',
      'artifacts',
    ]);
    list.remove();
  });

  it('keeps every tab on a rail that hides none', () => {
    const list = buildRail('saved', 'reading');
    expect(findShownTabElements(list)).toHaveLength(2);
  });
});

describe('findShownTabValues', () => {
  it('collects the strip item values of the shown tabs, skipping hidden ones', () => {
    const list = document.createElement('div');
    list.innerHTML = ['saved', 'reading', 'artifacts']
      .map(value => `<button data-slot="tab" data-strip-item="${value}"></button>`)
      .join('');
    document.body.append(list);
    findTabElements(list)[1].style.display = 'none';
    expect([...findShownTabValues(list)]).toStrictEqual(['saved', 'artifacts']);
    list.remove();
  });

  it('skips the More trigger, which carries no strip item', () => {
    const list = document.createElement('div');
    list.innerHTML =
      '<button data-slot="tab" data-strip-item="saved"></button><button data-slot="tab" ' +
      'data-strip-overflow data-value="saved"></button>';
    expect([...findShownTabValues(list)]).toStrictEqual(['saved']);
  });
});

describe('indexOfTabValue', () => {
  it.each<[string, null | string, number]>([
    ['the first tab as index 0', 'saved', 0],
    ['a later tab as its own index', 'artifacts', 2],
    ['a value no tab carries as -1', 'documents', -1],
    ['no active tab as -1', null, -1],
  ])('reports %s', (_case, value, expected) => {
    expect(
      indexOfTabValue(findTabElements(buildRail('saved', 'reading', 'artifacts')), value),
    ).toBe(expected);
  });
});

describe('measureTab', () => {
  it('reads the offset box of the tab it is given', () => {
    const tab = document.createElement('button');
    Object.defineProperties(tab, {
      offsetHeight: { value: 32 },
      offsetLeft: { value: 120 },
      offsetTop: { value: 4 },
      offsetWidth: { value: 96 },
    });
    expect(measureTab(tab)).toStrictEqual({ height: 32, left: 120, top: 4, width: 96 });
  });
});

describe('isSlideWithinDistance', () => {
  it.each<[string, number, number, number, boolean]>([
    ['slides for a move to the next tab', 0, 1, 2, true],
    ['slides for a move exactly at the limit', 0, 2, 2, true],
    ['snaps for a move one past the limit', 0, 3, 2, false],
    ['slides for a move backwards within the limit', 3, 1, 2, true],
    ['snaps for a re-measurement of the tab it is already on', 1, 1, 2, false],
    ['snaps for a first placement, which has no origin', -1, 0, 2, false],
    ['snaps for any move at all when the limit is zero', 0, 1, 0, false],
  ])('%s', (_case, fromIndex, toIndex, maxDistance, expected) => {
    expect(isSlideWithinDistance({ fromIndex, maxDistance, toIndex })).toBe(expected);
  });
});
