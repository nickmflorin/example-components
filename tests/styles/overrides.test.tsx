import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

import { render, screen } from '@testing-library/react';
import { Bookmark } from 'lucide-react';
import { compile } from 'tailwindcss';
import { beforeAll, describe, expect, it } from 'vitest';

import { Badge } from '../../src/components/badges';
import { Button } from '../../src/components/buttons/Button';
import { IconButton } from '../../src/components/buttons/IconButton';
import { cn } from '../../src/lib/class-names';

const ColorsDirectory = join(__dirname, '..', '..', 'src', 'styles', 'theme', 'colors');

const RolesSheet = readFileSync(join(ColorsDirectory, 'roles.css'), 'utf8');

const VariantsSheet = readFileSync(join(ColorsDirectory, 'variants.css'), 'utf8');

const TailwindSheet = readFileSync(
  join(dirname(createRequire(__filename).resolve('tailwindcss/package.json')), 'index.css'),
  'utf8',
);

const LayerStatement = '@layer theme, base, components, utilities;';

const UtilitiesLayer = '@layer utilities {\n@tailwind utilities;\n}';

const Theme = `
@theme {
  --color-red-500: #ef4444;
  --color-red-600: #dc2626;
}
`;

const OverrideClasses = ['bg-red-500', 'hover:bg-red-600', '[--role-fill:var(--brand-gold)]'];

const LayerBlockPattern = /^@layer ([\w-]+) \{\n([\s\S]*?)^\}/gmu;

const RoleDeclarationPattern = /(?:^|\s)--role-[\w-]+:/u;

interface LayerBlock {
  readonly body: string;
  readonly name: string;
}

const layerBlocksOf = (css: string): LayerBlock[] =>
  Array.from(css.matchAll(LayerBlockPattern), ([, name = '', body = '']) => ({ body, name }));

const bodyOf = (blocks: readonly LayerBlock[], layer: string): string =>
  blocks
    .filter(block => block.name === layer)
    .map(block => block.body)
    .join('\n');

describe('the color layers against a caller override', () => {
  let blocks: readonly LayerBlock[] = [];

  beforeAll(async () => {
    const { build } = await compile(
      `${LayerStatement}\n${Theme}\n${RolesSheet}\n${VariantsSheet}\n${UtilitiesLayer}`,
      {
        loadStylesheet: async id => {
          throw new Error(`Unexpected stylesheet import: ${id}`);
        },
      },
    );
    blocks = layerBlocksOf(build(OverrideClasses));
  });

  it('relies on the installed Tailwind ordering base, components and utilities', () => {
    expect(TailwindSheet).toContain(LayerStatement);
  });

  it('emits the role blocks, the looks and the override candidates in layer order', () => {
    const names = blocks.map(block => block.name);
    expect(names.indexOf('base')).toBeGreaterThanOrEqual(0);
    expect(names.indexOf('components')).toBeGreaterThan(names.indexOf('base'));
    expect(names.indexOf('utilities')).toBeGreaterThan(names.indexOf('components'));
  });

  it('places the role blocks in the base layer alone', () => {
    expect(bodyOf(blocks, 'base')).toContain('--role-fill: var(--primary)');
    expect(bodyOf(blocks, 'components')).not.toMatch(RoleDeclarationPattern);
    expect(bodyOf(blocks, 'utilities')).not.toContain('--role-fill: var(--primary)');
  });

  it('places the variant looks in the components layer alone', () => {
    expect(bodyOf(blocks, 'components')).toContain('background-color: var(--role-fill)');
    expect(bodyOf(blocks, 'base')).not.toContain('background-color');
    expect(bodyOf(blocks, 'utilities')).not.toContain('var(--role-fill)');
  });

  it('places the override candidates in the utilities layer alone', () => {
    const utilities = bodyOf(blocks, 'utilities');
    expect(utilities).toContain('.bg-red-500');
    expect(utilities).toContain('.hover\\:bg-red-600');
    expect(utilities).toContain('--role-fill: var(--brand-gold)');
  });

  it('keeps the override candidates out of the base and components layers', () => {
    expect(bodyOf(blocks, 'base')).not.toContain('--brand-gold');
    expect(bodyOf(blocks, 'components')).not.toContain('--brand-gold');
    expect(bodyOf(blocks, 'components')).not.toContain('.bg-red-500');
  });

  it.each(OverrideClasses)('keeps %s on a colored button after class merging', overrideClass => {
    render(
      <button
        className={cn('inline-flex', OverrideClasses)}
        data-color='primary'
        data-testid='fixture'
        data-variant='solid'
        type='button'
      >
        Label
      </button>,
    );
    const fixture = screen.getByTestId('fixture');
    expect(fixture).toHaveClass(overrideClass);
  });

  it.each(OverrideClasses)('keeps %s on the root of a colored badge', overrideClass => {
    render(
      <Badge
        className={OverrideClasses.join(' ')}
        color='primary'
        data-testid='badge'
        variant='solid'
      >
        Label
      </Badge>,
    );
    const badge = screen.getByTestId('badge');
    expect(badge).toHaveClass(overrideClass);
    expect(badge).toHaveAttribute('data-color', 'primary');
    expect(badge).toHaveAttribute('data-variant', 'solid');
  });

  it.each(OverrideClasses)('keeps %s on the root of a colored Button', overrideClass => {
    render(
      <Button
        className={OverrideClasses.join(' ')}
        color='primary'
        data-testid='button'
        variant='solid'
      >
        Label
      </Button>,
    );
    const button = screen.getByTestId('button');
    expect(button).toHaveClass(overrideClass);
    expect(button).toHaveAttribute('data-color', 'primary');
    expect(button).toHaveAttribute('data-variant', 'solid');
  });

  it.each(OverrideClasses)('keeps %s on the root of a colored IconButton', overrideClass => {
    render(
      <IconButton
        aria-label='Save'
        className={OverrideClasses.join(' ')}
        color='primary'
        data-testid='icon-button'
        icon={Bookmark}
        variant='solid'
      />,
    );
    const iconButton = screen.getByTestId('icon-button');
    expect(iconButton).toHaveClass(overrideClass);
    expect(iconButton).toHaveAttribute('data-color', 'primary');
    expect(iconButton).toHaveAttribute('data-variant', 'solid');
  });
});
