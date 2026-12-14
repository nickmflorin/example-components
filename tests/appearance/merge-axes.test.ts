import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { MockInstance } from 'vitest';

import { mergeAxes } from '@/appearance/precedence';
import { logger } from '@/logger/logger';

const Classes = { round: 'rounded-full', square: 'rounded-md' };

const shapeAxes = (value: string | undefined) => ({
  shape: { fallback: 'square', record: Classes, value },
});

describe('mergeAxes', () => {
  let warn: MockInstance<typeof logger.warn>;

  beforeEach(() => {
    warn = vi.spyOn(logger, 'warn').mockReturnValue(undefined);
  });

  afterEach(() => {
    warn.mockRestore();
  });

  it('lets a conflicting caller class beat an axis default', () => {
    expect(mergeAxes('DefaultLoses', 'rounded-full', shapeAxes(undefined))).toBe('rounded-full');
  });

  it('lets an explicit axis value beat a conflicting caller class', () => {
    expect(mergeAxes('ExplicitWins', 'rounded-full', shapeAxes('square'))).toBe('rounded-md');
  });

  it('keeps a caller class the axis does not conflict with', () => {
    expect(mergeAxes('NonConflicting', 'p-2 rounded-full', shapeAxes('square'))).toBe(
      'p-2 rounded-md',
    );
  });

  it('warns once with the dropped class and the winning classes', () => {
    mergeAxes('WarnsOnce', 'rounded-full', shapeAxes('square'));
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      '<WarnsOnce> dropped "rounded-full" from className: the shape prop sets "rounded-md".',
    );
  });

  it('warns nothing more when the same component repeats the same override', () => {
    mergeAxes('Repeats', 'rounded-full', shapeAxes('square'));
    mergeAxes('Repeats', 'rounded-full', shapeAxes('square'));
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('warns again when the dropped class differs', () => {
    mergeAxes('NewClass', 'rounded-full', shapeAxes('square'));
    mergeAxes('NewClass', 'rounded-lg', shapeAxes('square'));
    expect(warn).toHaveBeenCalledTimes(2);
  });

  it('warns again when the winning value differs', () => {
    mergeAxes('NewValue', 'rounded-lg', shapeAxes('square'));
    mergeAxes('NewValue', 'rounded-lg', shapeAxes('round'));
    expect(warn).toHaveBeenCalledTimes(2);
  });

  it('warns again for the same override from another component', () => {
    mergeAxes('FirstComponent', 'rounded-full', shapeAxes('square'));
    mergeAxes('SecondComponent', 'rounded-full', shapeAxes('square'));
    expect(warn).toHaveBeenCalledTimes(2);
  });

  it.each<[string, string | undefined, string | undefined]>([
    ['no className is passed', undefined, 'square'],
    ['the className is empty', '', 'square'],
    ['only defaults apply', 'rounded-full', undefined],
    ['the explicit value drops nothing', 'p-2', 'square'],
  ])('warns nothing when %s', (label, className, value) => {
    mergeAxes(`Silent ${label}`, className, shapeAxes(value));
    expect(warn).not.toHaveBeenCalled();
  });
});
