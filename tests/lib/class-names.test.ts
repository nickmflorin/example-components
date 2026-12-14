import { describe, expect, it } from 'vitest';

import { cn } from '../../src/lib/class-names';

describe('cn', () => {
  it.each<[string, string[], string]>([
    [
      'drops an earlier control leading for a later text size',
      ['leading-control-md', 'text-sm'],
      'text-sm',
    ],
    ['drops an earlier numeric leading for a later text size', ['leading-5', 'text-xs'], 'text-xs'],
    [
      'keeps a later control leading after a text size',
      ['text-sm', 'leading-control-md'],
      'text-sm leading-control-md',
    ],
    [
      'lets a later control leading replace an earlier one',
      ['leading-control-sm', 'leading-control-lg'],
      'leading-control-lg',
    ],
  ])('%s', (_case, inputs, expected) => {
    expect(cn(...inputs)).toBe(expected);
  });
});
