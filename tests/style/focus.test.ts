import { describe, expect, it } from 'vitest';

import {
  FocusOutline,
  FocusOutlineWithin,
  FocusRing,
  HoverOutline,
  HoverOutlineWithin,
  InteractiveOutline,
  InteractiveOutlineWithin,
  PressOutlineWithin,
  PressTransition,
} from '../../src/style';

const classesOf = (value: string): readonly string[] => value.split(' ');

const withoutWithin = (name: string): string => name.replace('-within:', ':');

describe('focus, hover and press style constants', () => {
  it.each<[string, string, readonly string[]]>([
    [
      'FocusRing',
      FocusRing,
      ['outline-none', 'focus-visible:ring-2', 'focus-visible:ring-ring/50'],
    ],
    ['FocusOutline', FocusOutline, ['focused:outline-focus']],
    ['FocusOutlineWithin', FocusOutlineWithin, ['focused-within:outline-focus']],
    ['HoverOutline', HoverOutline, ['hovered:outline-hover']],
    ['HoverOutlineWithin', HoverOutlineWithin, ['hovered-within:outline-hover']],
    ['InteractiveOutline', InteractiveOutline, ['outline-interactive']],
    ['InteractiveOutlineWithin', InteractiveOutlineWithin, ['outline-interactive-within']],
    ['PressOutlineWithin', PressOutlineWithin, ['pressed-within:outline-press']],
    [
      'PressTransition',
      PressTransition,
      [
        'motion-safe:transition-[outline-color,outline-width,outline-offset]',
        'motion-safe:duration-100',
        'motion-safe:ease-out',
      ],
    ],
  ])('%s is exactly its class set', (_label, constant, expected) => {
    expect(classesOf(constant)).toStrictEqual(expected);
  });

  it.each<[string, string]>([
    ['FocusOutline', FocusOutline],
    ['FocusOutlineWithin', FocusOutlineWithin],
  ])('%s responds to the focused variants only, never to a bare focus', (_label, constant) => {
    classesOf(constant).forEach(name => {
      expect(name).toMatch(/^focused(-within)?:/u);
    });
    expect(constant).not.toMatch(/(^|[\s:])focus:/u);
  });

  it('draws FocusRing on keyboard focus only, never on a bare focus', () => {
    classesOf(FocusRing)
      .filter(name => name.includes(':'))
      .forEach(name => {
        expect(name).toMatch(/^focus-visible:/u);
      });
    expect(FocusRing).not.toMatch(/(^|[\s:])focus:/u);
  });

  it('draws the pressed look of a container as the press outline, with no scale', () => {
    expect(PressOutlineWithin).toContain('pressed-within:outline-press');
    expect(PressOutlineWithin).not.toContain('scale-');
  });

  it('responds to the pressed variants only on PressOutlineWithin', () => {
    classesOf(PressOutlineWithin).forEach(name => {
      expect(name).toMatch(/^pressed-within:/u);
    });
  });

  it('names no transform in the press transition', () => {
    expect(PressTransition).not.toContain('transform');
  });

  it.each<[string, string]>([
    ['HoverOutline', HoverOutline],
    ['HoverOutlineWithin', HoverOutlineWithin],
  ])('%s responds to the hovered variants only', (_label, constant) => {
    classesOf(constant).forEach(name => {
      expect(name).toMatch(/^hovered(-within)?:/u);
    });
  });

  it.each<[string, string, string]>([
    ['focus', FocusOutlineWithin, FocusOutline],
    ['hover', HoverOutlineWithin, HoverOutline],
  ])(
    'declares the %s within form with the same utilities as its direct form',
    (_label, within, direct) => {
      expect(classesOf(within).map(withoutWithin)).toStrictEqual(classesOf(direct));
    },
  );

  it('names the interactive within utility as the direct one with a -within suffix', () => {
    expect(InteractiveOutlineWithin).toBe(`${InteractiveOutline}-within`);
  });
});
