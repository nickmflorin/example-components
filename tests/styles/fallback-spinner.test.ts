import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

const Whitespace = /\s+/g;
const OpenBrace = /\{/g;
const ComponentsLayer = /^\s*@layer components \{(?<body>.*)\}\s*$/;

const FallbackSpinnerSheet = readFileSync(
  join(__dirname, '..', '..', 'src', 'styles', 'components', 'fallback-spinner.css'),
  'utf8',
).replaceAll(Whitespace, ' ');

const LayerMatch = ComponentsLayer.exec(FallbackSpinnerSheet);

const LayerBody = LayerMatch?.groups?.body;

describe('the fallback-spinner stylesheet', () => {
  it('declares every rule inside @layer components', () => {
    expect(LayerBody).toBeDefined();
  });

  it.each<[string, string]>([
    [
      'a parent of the overlay positioned and its text made transparent',
      "[data-loading]:has(> [data-slot='fallback-spinner']) { position: relative; " +
        '-webkit-text-fill-color: transparent; }',
    ],
    [
      'the svg beside the overlay hidden',
      "[data-loading]:has(> [data-slot='fallback-spinner']) > svg { visibility: hidden; }",
    ],
  ])('holds the rule for %s', (_label, rule) => {
    expect(LayerBody).toContain(rule);
  });

  it('holds exactly two rules', () => {
    expect(LayerBody?.match(OpenBrace)).toHaveLength(2);
  });
});
