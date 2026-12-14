import { describe, expect, it } from 'vitest';

import { PageGutters } from '../pages/gutter';

const Axes = [
  ['the inline axis', PageGutters.inline, '--page-gutter-inline'],
  ['the block start', PageGutters['block-start'], '--page-gutter-block'],
  ['the block end', PageGutters['block-end'], '--page-gutter-block'],
] as const satisfies readonly (readonly [string, string, string])[];

describe('the page gutter classes', () => {
  it.each(Axes)('reads %s from its own property first', (_label, classes, property) => {
    expect.assertions(1);
    expect(classes).toContain(`(${property},`);
  });

  it.each(Axes)('falls back from %s to the whole-page gutter', (_label, classes) => {
    expect.assertions(1);
    expect(classes).toContain('var(--page-gutter,1.5rem)');
  });

  it('separates the block edges from the inline one, so an axis can differ', () => {
    expect.assertions(2);
    expect(PageGutters['block-start']).toContain('--page-gutter-block');
    expect(PageGutters.inline).not.toContain('--page-gutter-block');
  });

  it('holds both block edges to one property, so a page is not lopsided by default', () => {
    expect.assertions(1);
    expect(PageGutters['block-start'].replace('pt-', '')).toBe(
      PageGutters['block-end'].replace('pb-', ''),
    );
  });
});
