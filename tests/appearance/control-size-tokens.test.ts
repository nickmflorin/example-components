import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { ControlSize, IconSize } from '@/appearance/enums';

const ThemeSheet = readFileSync(
  join(__dirname, '..', '..', 'src', 'styles', 'theme', 'index.css'),
  'utf8',
).replace(/\/\*[\s\S]*?\*\//g, '');

const suffixesOf = (prefix: string): string[] =>
  [...ThemeSheet.matchAll(new RegExp(`^\\s*--${prefix}-([\\w-]+)\\s*:`, 'gm'))].map(
    match => match[1],
  );

const differenceFrom = (
  declared: string[],
  members: string[],
): { extra: string[]; missing: string[] } => ({
  extra: declared.filter(name => !members.includes(name)).toSorted(),
  missing: members.filter(name => !declared.includes(name)).toSorted(),
});

const NoDifference = { extra: [], missing: [] };

const ControlSizes: string[] = Object.values(ControlSize);

const IconSizes: string[] = Object.values(IconSize);

describe('the size tokens in styles/theme/index.css', () => {
  it.each<[string, string[], string[]]>([
    [
      '--spacing-control, apart from --spacing-control-inset, and ControlSize',
      suffixesOf('spacing-control').filter(name => !name.startsWith('inset-')),
      ControlSizes,
    ],
    ['--spacing-control-inset and ControlSize', suffixesOf('spacing-control-inset'), ControlSizes],
    ['--leading-control and ControlSize', suffixesOf('leading-control'), ControlSizes],
    ['--spacing-icon and IconSize', suffixesOf('spacing-icon'), IconSizes],
  ])('declare the same sizes under %s', (_label, declared, members) => {
    expect(differenceFrom(declared, members)).toStrictEqual(NoDifference);
  });
});
