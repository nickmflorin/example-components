import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { compile } from 'tailwindcss';
import { beforeAll, describe, expect, it } from 'vitest';

import { cn } from '../../src/lib/class-names';

const RaisedSurfaceSheet = readFileSync(
  join(__dirname, '..', '..', 'src', 'styles', 'components', 'surfaces.css'),
  'utf8',
);

const Theme = `
@theme {
  --color-surface-raised: #ffffff;
  --color-surface-raised-border: #cccccc;
  --radius-md: 6px;
  --radius-card: 15px;
}
`;

const Candidates = ['raised-surface', 'rounded-(--radius-card)', 'border-0', 'bg-transparent'];

describe('the compiled raised-surface utility', () => {
  let output = '';

  beforeAll(async () => {
    const { build } = await compile(`${Theme}\n${RaisedSurfaceSheet}\n@tailwind utilities;`, {
      loadStylesheet: async id => {
        throw new Error(`Unexpected stylesheet import: ${id}`);
      },
    });
    output = build(Candidates);
  });

  it('is emitted, so the order below is read from a real build', () => {
    expect(output).toContain('.raised-surface');
  });

  it.each<[string, string]>([
    ['the radius override', '.rounded-\\(--radius-card\\)'],
    ['the border-width override', '.border-0'],
    ['the background override', '.bg-transparent'],
  ])('is placed before %s, so the override wins', (_label, selector) => {
    expect(output).toContain(selector);
    expect(output.indexOf(selector)).toBeGreaterThan(output.indexOf('.raised-surface'));
  });

  it('survives class merging beside a radius override', () => {
    expect(cn('raised-surface', 'rounded-(--radius-card)')).toBe(
      'raised-surface rounded-(--radius-card)',
    );
  });
});
