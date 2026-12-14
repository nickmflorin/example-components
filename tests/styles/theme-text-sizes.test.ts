import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { ThemeTextSizes } from '../../src/lib/class-names';

const StylesDirectory = join(__dirname, '..', '..', 'src', 'styles');

const ComponentsDirectory = join(StylesDirectory, 'components');

const TypographySheet = join(StylesDirectory, 'typography.css');

const Sheets = [
  ...readdirSync(ComponentsDirectory)
    .filter(file => file.endsWith('.css'))
    .map(file => join(ComponentsDirectory, file)),
  TypographySheet,
].map(path => readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''));

const isCompanionProperty = (name: string): boolean => name.includes('--');

const declaredSizes = (sheet: string): string[] =>
  [...sheet.matchAll(/@utility text-([\w-]+)/g), ...sheet.matchAll(/^\s*--text-([\w-]+)\s*:/gm)]
    .map(match => match[1])
    .filter(name => !isCompanionProperty(name));

const Declared = Sheets.flatMap(declaredSizes);

describe('the font sizes declared under styles/components and in styles/typography.css', () => {
  it('include a token and a utility, so the scan reads both forms', () => {
    expect(Declared).toStrictEqual(expect.arrayContaining(['conversation-wide', 'page-title']));
  });

  it('are each registered in ThemeTextSizes, so tailwind-merge reads them as sizes', () => {
    expect(Declared.filter(name => !ThemeTextSizes.some(size => size === name))).toStrictEqual([]);
  });
});
