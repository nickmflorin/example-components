import { describe, expect, it } from 'vitest';

import { forceScrollOrHiddenOverflow } from '../overflow';

describe('forceScrollOrHiddenOverflow', () => {
  it.each<{ readonly expected: string; readonly isScrollable: boolean; readonly label: string }>([
    { expected: 'overflow-y-auto overflow-x-hidden', isScrollable: true, label: 'scrolls' },
    { expected: 'overflow-hidden', isScrollable: false, label: 'rests' },
  ])('composes $expected last when the region $label', ({ expected, isScrollable }) => {
    expect(forceScrollOrHiddenOverflow(isScrollable, 'flex grow')).toBe(
      `relative flex grow ${expected}`,
    );
  });

  it.each<{
    readonly callerClassName: string;
    readonly expected: string;
    readonly isScrollable: boolean;
  }>([
    {
      callerClassName: 'overflow-y-scroll',
      expected: 'overflow-y-auto overflow-x-hidden',
      isScrollable: true,
    },
    {
      callerClassName: 'overflow-x-visible',
      expected: 'overflow-y-auto overflow-x-hidden',
      isScrollable: true,
    },
    { callerClassName: 'overflow-y-auto', expected: 'overflow-hidden', isScrollable: false },
    { callerClassName: 'overflow-x-clip', expected: 'overflow-hidden', isScrollable: false },
  ])(
    "displaces the caller's $callerClassName when isScrollable is $isScrollable",
    ({ callerClassName, expected, isScrollable }) => {
      expect(forceScrollOrHiddenOverflow(isScrollable, 'flex grow', callerClassName)).toBe(
        `relative flex grow ${expected}`,
      );
    },
  );

  it.each<{ readonly expected: string; readonly isScrollable: boolean }>([
    { expected: 'overflow-y-auto overflow-x-hidden', isScrollable: true },
    { expected: 'overflow-hidden', isScrollable: false },
  ])(
    'keeps a non-overflow class the caller passed beside a conflicting one when isScrollable is ' +
      '$isScrollable',
    ({ expected, isScrollable }) => {
      expect(
        forceScrollOrHiddenOverflow(isScrollable, 'flex grow', 'overflow-y-scroll rounded-lg'),
      ).toBe(`relative flex grow rounded-lg ${expected}`);
    },
  );

  it.each<{ readonly classNames: (string | undefined)[]; readonly label: string }>([
    { classNames: [undefined, 'flex grow'], label: 'the first argument' },
    { classNames: ['flex grow', undefined], label: 'the last argument' },
    { classNames: ['flex', undefined, 'grow'], label: 'an argument between two others' },
  ])('skips an undefined passed as $label', ({ classNames }) => {
    expect(forceScrollOrHiddenOverflow(true, ...classNames)).toBe(
      'relative flex grow overflow-y-auto overflow-x-hidden',
    );
    expect(forceScrollOrHiddenOverflow(false, ...classNames)).toBe(
      'relative flex grow overflow-hidden',
    );
  });
});
