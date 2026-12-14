import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

const css = readFileSync(join(__dirname, '..', 'layout.css'), 'utf8');

describe('layout.css', () => {
  it.each<[string, string, string]>([
    ['text-page-title', 'var(--text-2xl)', '1.75rem'],
    ['text-page-description', 'var(--text-sm)', '0.9375rem'],
  ])('declares %s at its base size with one sm step', (utility, base, step) => {
    const block = new RegExp(`@utility ${utility} \\{([\\s\\S]*?)^\\}`, 'm').exec(css)?.[1] ?? '';
    expect(block).toContain(`font-size: ${base};`);
    expect(block).toMatch(new RegExp(`@variant sm \\{\\s*font-size: ${step};`));
  });
});
