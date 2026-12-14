import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

const ThemeModule = join(__dirname, 'styles', 'theme');

const css = readdirSync(ThemeModule, { encoding: 'utf8', recursive: true })
  .filter(file => file.endsWith('.css'))
  .map(file => readFileSync(join(ThemeModule, file), 'utf8'))
  .join('\n');

const Reference = /^var\((--[\w-]+)\)$/;

/**
 * Defines the least lightness a surface and its foreground may sit apart in OKLCH.
 *
 * A direction guard rather than a contrast standard: an ink-on-ink pair sits near zero and a real
 * pair at 0.38 or more, and 0.2 leaves room for the gold primary button, whose pair sits at 0.23.
 */
const MinimumLightnessGap = 0.2;

const tokensOf = (selector: string): Map<string, string> => {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const blocks = [...css.matchAll(new RegExp(`^${escaped}\\s*\\{([\\s\\S]*?)^\\}`, 'gm'))];
  if (blocks.length === 0) {
    throw new Error(`No ${selector} block in the theme module`);
  }
  const tokens = new Map<string, string>();
  for (const block of blocks) {
    const declarations = block[1].replace(/\/\*[\s\S]*?\*\//g, '');
    for (const decl of declarations.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
      tokens.set(decl[1], decl[2].trim());
    }
  }
  return tokens;
};

const sourceOf = (palette: Map<string, string>, token: string): string => {
  const reference = Reference.exec(palette.get(token) ?? '');
  return reference === null ? token : sourceOf(palette, reference[1]);
};

const lightnessOf = (palette: Map<string, string>, token: string): number => {
  const value = palette.get(sourceOf(palette, token));
  return value === undefined ? NaN : Number(/oklch\(\s*([\d.]+)/.exec(value)?.[1] ?? NaN);
};

const root = tokensOf(':root');
const dark = tokensOf('.dark');
const darkPalette = new Map([...root, ...dark]);

describe('theme dark palette', () => {
  it('draws the foreground of every surface it overrides from a value it declares', () => {
    const lightInk = [...dark.keys()]
      .filter(token => !token.endsWith('-foreground'))
      .filter(token => root.has(`${token}-foreground`))
      .filter(token => !dark.has(sourceOf(darkPalette, `${token}-foreground`)));
    expect(lightInk).toStrictEqual([]);
  });

  it('overrides the light palette inks that would vanish on a dark chart', () => {
    expect(['--chart-3', '--chart-5'].filter(token => !dark.has(token))).toStrictEqual([]);
  });

  it('keeps surface and foreground lightness separated in both palettes', () => {
    const palettes = { dark: darkPalette, light: root };
    const tooClose = Object.entries(palettes).flatMap(([name, palette]) =>
      [...palette.keys()]
        .filter(token => palette.has(`${token}-foreground`))
        .map(token => ({
          ink: lightnessOf(palette, `${token}-foreground`),
          pair: `${name}:${token}`,
          surface: lightnessOf(palette, token),
        }))
        .filter(({ ink, surface }) => !Number.isNaN(surface) && !Number.isNaN(ink))
        .filter(
          ({ ink, surface }) => Number(Math.abs(surface - ink).toFixed(4)) < MinimumLightnessGap,
        ),
    );
    expect(tooClose).toStrictEqual([]);
  });
});
