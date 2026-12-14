import { describe, expect, it } from 'vitest';

import {
  MenuItemClasses,
  MenuItemHighlight,
  MenuItemHighlightClasses,
} from '../../src/style/menu-item';

const classesOf = (value: string): readonly string[] => value.split(' ');

describe('menu item style constants', () => {
  it('lays an item out as a pressable row with a 14px medium label and a 16px icon', () => {
    expect(classesOf(MenuItemClasses)).toStrictEqual(
      expect.arrayContaining([
        'relative',
        'flex',
        'items-center',
        '[&:not([aria-haspopup])]:active:translate-y-[0.5px]',
        '[&:not([aria-haspopup])]:active:scale-[0.995]',
        'gap-2',
        'rounded-sm',
        'px-2',
        'py-2',
        'text-sm',
        'font-medium',
        "[&_svg:not([class*='size-'])]:size-4",
      ]),
    );
  });

  it('dims a disabled item and colors a destructive one', () => {
    expect(classesOf(MenuItemClasses)).toStrictEqual(
      expect.arrayContaining([
        'data-[disabled]:opacity-50',
        'data-[variant=destructive]:text-destructive',
        'data-[variant=destructive]:*:[svg]:text-destructive!',
      ]),
    );
  });

  it('names a highlight for focus and one for hover', () => {
    expect(Object.keys(MenuItemHighlightClasses)).toStrictEqual([
      MenuItemHighlight.Focus,
      MenuItemHighlight.Hover,
    ]);
  });

  it('highlights on focus alone for the focus highlight', () => {
    expect(classesOf(MenuItemHighlightClasses[MenuItemHighlight.Focus])).toStrictEqual([
      'focus:bg-surface-floating-hover',
      'focus:text-foreground',
      'data-[variant=destructive]:focus:bg-destructive/10',
      'data-[variant=destructive]:focus:text-destructive',
      'dark:data-[variant=destructive]:focus:bg-destructive/20',
    ]);
  });

  it('highlights on hover and keyboard focus for the hover highlight', () => {
    const classes = classesOf(MenuItemHighlightClasses[MenuItemHighlight.Hover]);
    expect(classes).toStrictEqual(
      expect.arrayContaining([
        'hover:bg-surface-floating-hover',
        'hover:text-foreground',
        'focus-visible:bg-surface-floating-hover',
        'data-[variant=destructive]:hover:bg-destructive/10',
      ]),
    );
    expect(classes.filter(name => /(^|[\s:])focus:/u.test(name))).toStrictEqual([]);
  });
});
