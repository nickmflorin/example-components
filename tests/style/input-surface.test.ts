import { describe, expect, it } from 'vitest';

import { ControlSize } from '../../src/appearance/enums';
import { inputSurfaceClasses, InputSurfaceFocus } from '../../src/style/input-surface';

const Sizes = Object.values(ControlSize);

const HeightClassPattern = /^(min-)?h-/;

const classesOf = (value: string): string[] => value.split(' ');

describe('inputSurfaceClasses', () => {
  it('holds the md row height with no options, and none of the old fixed height', () => {
    const classes = classesOf(inputSurfaceClasses());
    expect(classes).toContain('h-control-md');
    expect(classes).not.toContain('h-9');
  });

  it.each(Sizes)('holds the row height of the %s size', size => {
    const classes = classesOf(inputSurfaceClasses({ height: 'row', size }));
    expect(classes).toContain(`h-control-${size}`);
    expect(classes.some(token => token.startsWith('min-h-control-'))).toBe(false);
  });

  it.each(Sizes)('holds only the %s floor when the height follows content', size => {
    const classes = classesOf(inputSurfaceClasses({ height: 'content', size }));
    expect(classes).toContain(`min-h-control-${size}`);
    expect(classes.some(token => token.startsWith('h-control-'))).toBe(false);
  });

  it('sets no height class when the height is none', () => {
    const classes = classesOf(inputSurfaceClasses({ height: 'none', size: ControlSize.Lg }));
    expect(classes.some(token => HeightClassPattern.test(token))).toBe(false);
  });

  it.each([InputSurfaceFocus.Control, InputSurfaceFocus.Self])(
    'keeps the base surface under the %s focus',
    focus => {
      expect(classesOf(inputSurfaceClasses({ focus }))).toContain('bg-input-background');
    },
  );

  it('draws a different focus treatment for control focus than for self focus', () => {
    expect(inputSurfaceClasses({ focus: InputSurfaceFocus.Control })).not.toBe(
      inputSurfaceClasses({ focus: InputSurfaceFocus.Self }),
    );
  });
});
