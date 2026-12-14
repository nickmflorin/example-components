import { describe, expect, it } from 'vitest';

import type { SidebarWidth } from '../types';

import { resolveSidebarWidth } from '../types';

describe('resolveSidebarWidth', () => {
  it.each<[string, SidebarWidth, `${number}px`]>([
    ['converts a numeric width to a pixel string', 240, '240px'],
    ['converts a zero width to a pixel string', 0, '0px'],
    ['passes a pixel string through unchanged', '280px', '280px'],
  ])('%s', (_label, width, expected) => {
    expect(resolveSidebarWidth(width)).toBe(expected);
  });
});
