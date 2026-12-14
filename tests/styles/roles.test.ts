import { describe, expect, it } from 'vitest';

import type { FixtureElement } from './support/css-rules';

import { Color, ColorRole } from '../../src/appearance/enums';

import { elementOf, matchesSelector, readStylesheet, rulesOf } from './support/css-rules';

const RoleBlocks = rulesOf(readStylesheet('theme/colors/roles.css')).filter(rule =>
  rule.declarations.includes('--role-'),
);

const DeclaredVariables = new Set(
  [readStylesheet('theme/colors/index.css'), readStylesheet('theme/colors/status.css')].flatMap(
    sheet => [...sheet.matchAll(/^\s*(--[\w-]+)\s*:/gm)].map(match => match[1]),
  ),
);

const colorOfBlock = (selector: string): string | undefined =>
  /\[data-color='([a-z-]+)'\]/.exec(selector)?.at(1);

const matchedColors = (element: FixtureElement): (string | undefined)[] =>
  RoleBlocks.flatMap(block =>
    matchesSelector(element, block.selector) ? [colorOfBlock(block.selector)] : [],
  );

interface Fixture {
  readonly attributes: Readonly<Record<string, string>>;
  readonly isPressable: boolean;
  readonly label: string;
  readonly tag: string;
}

const Fixtures: readonly Fixture[] = [
  { attributes: {}, isPressable: true, label: 'a button', tag: 'button' },
  { attributes: { href: '/x' }, isPressable: true, label: 'a link', tag: 'a' },
  { attributes: {}, isPressable: false, label: 'a div', tag: 'div' },
  { attributes: { disabled: '' }, isPressable: false, label: 'a disabled button', tag: 'button' },
  {
    attributes: { 'data-disabled': '' },
    isPressable: false,
    label: 'a button marked data-disabled',
    tag: 'button',
  },
  {
    attributes: { 'aria-disabled': 'true' },
    isPressable: false,
    label: 'a button marked aria-disabled',
    tag: 'button',
  },
];

interface State {
  readonly attributes: Readonly<Record<string, string>>;
  readonly isPointerOrKeyHeld: boolean;
  readonly isSelected: boolean;
  readonly label: string;
}

const Hovered = { 'data-test-hover': '' };

const States: readonly State[] = [
  { attributes: {}, isPointerOrKeyHeld: false, isSelected: false, label: 'rest' },
  { attributes: Hovered, isPointerOrKeyHeld: true, isSelected: false, label: 'hovered' },
  {
    attributes: { ...Hovered, 'data-test-active': '' },
    isPointerOrKeyHeld: true,
    isSelected: false,
    label: 'held with the pointer',
  },
  {
    attributes: { 'data-test-active': '' },
    isPointerOrKeyHeld: true,
    isSelected: false,
    label: 'held with the keyboard and not hovered',
  },
  {
    attributes: { 'data-selected': '' },
    isPointerOrKeyHeld: false,
    isSelected: true,
    label: 'selected',
  },
  {
    attributes: { 'data-state': 'open' },
    isPointerOrKeyHeld: false,
    isSelected: true,
    label: 'open',
  },
  {
    attributes: { ...Hovered, 'data-selected': '' },
    isPointerOrKeyHeld: true,
    isSelected: true,
    label: 'selected and hovered',
  },
];

const expectedColor = (source: string, target: string, state: State, fixture: Fixture): string => {
  if (state.isSelected) {
    return target;
  }
  if (state.isPointerOrKeyHeld && fixture.isPressable) {
    return target;
  }
  return source;
};

const ColorPairs = Object.values(Color).flatMap(source =>
  Object.values(Color).map(target => ({ source, target })),
);

const FixtureRows = Fixtures.map((fixture): [string, Fixture] => [fixture.label, fixture]);

describe('the role blocks of theme/colors/roles.css', () => {
  it('declare one block per Color member, each inside the base layer', () => {
    expect(RoleBlocks.map(block => block.layer)).toStrictEqual(RoleBlocks.map(() => 'base'));
    expect(RoleBlocks.map(block => colorOfBlock(block.selector)).toSorted()).toStrictEqual(
      Object.values(Color).toSorted(),
    );
  });

  it.each(Object.values(Color))('give %s every resting ColorRole', color => {
    const block = RoleBlocks.find(candidate => colorOfBlock(candidate.selector) === color);
    expect(
      Object.values(ColorRole).filter(role => !block?.declarations.includes(`--role-${role}:`)),
    ).toStrictEqual([]);
  });

  it('read only variables that theme/colors/index.css or status.css declares', () => {
    const named = RoleBlocks.flatMap(block =>
      [...block.declarations.matchAll(/var\((--[\w-]+)/g)].map(match => match[1]),
    );
    expect(named.length).toBeGreaterThan(0);
    expect(named.filter(name => !DeclaredVariables.has(name))).toStrictEqual([]);
  });

  it.each(FixtureRows)(
    'match exactly the one block each state selects, for every color pair, on %s',
    (_label, fixture) => {
      const mismatches = ColorPairs.flatMap(({ source, target }) =>
        States.flatMap(state => {
          const matched = matchedColors(
            elementOf(fixture.tag, {
              ...fixture.attributes,
              ...state.attributes,
              'data-color': source,
              'data-hover-color': target,
              'data-selected-color': target,
            }),
          );
          const expected = expectedColor(source, target, state, fixture);
          return matched.length === 1 && matched.at(0) === expected
            ? []
            : [
                `${source} -> ${target}, ${state.label}: ` +
                  `expected ${expected}, got [${matched.join(', ')}]`,
              ];
        }),
      );
      expect(mismatches).toStrictEqual([]);
    },
  );

  it.each(Object.values(Color))(
    'keep %s when a hover or a selection names no swap color',
    color => {
      const other = Object.values(Color).find(candidate => candidate !== color) ?? color;
      const attributeSets: readonly Readonly<Record<string, string>>[] = [
        { 'data-color': color, ...Hovered },
        { 'data-color': color, 'data-selected': '' },
        { 'data-color': color, 'data-hover-color': other, 'data-selected': '', ...Hovered },
        { 'data-color': color, 'data-selected-color': other },
      ];
      expect(
        attributeSets.map(attributes => matchedColors(elementOf('button', attributes))),
      ).toStrictEqual(attributeSets.map(() => [color]));
    },
  );
});
