import { describe, expect, it } from 'vitest';

import type { CssRule, FixtureElement } from './support/css-rules';

import { ColorRole, ColorVariant } from '../../src/appearance/enums';

import { elementOf, matchesSelector, readStylesheet, rulesOf } from './support/css-rules';

type LookKind = 'active' | 'disabled' | 'hover' | 'rest';

const BoxedVariants: readonly string[] = [
  ColorVariant.Solid,
  ColorVariant.Soft,
  ColorVariant.Outlined,
  ColorVariant.Raised,
  ColorVariant.Ghost,
];

const LookKinds: readonly LookKind[] = ['rest', 'hover', 'active', 'disabled'];

const VariantRules = rulesOf(readStylesheet('theme/colors/variants.css'));

const CompactRules = rulesOf(readStylesheet('components/badges.css')).filter(rule =>
  rule.selector.includes("[data-variant='compact']"),
);

const RestingRoles = new Set<string>(Object.values(ColorRole));

const Whitespace = /\s+/g;
const VariantArm = /\[data-(?:selected-|hover-)?variant='/g;
const GuardedVariantArm = /\[data-color\]\[data-(?:selected-|hover-)?variant='/g;
const RoleName = /--role-([a-z-]+)/g;
const DisabledChain = /var\(--role-([a-z-]+)-disabled, var\(--role-([a-z-]+)\)\)/g;

const compacted = (selector: string): string => selector.replace(Whitespace, '');

const kindOf = (rule: CssRule): LookKind => {
  const selector = compacted(rule.selector);
  if (selector.endsWith('):hover')) {
    return 'hover';
  }
  if (selector.endsWith('):active')) {
    return 'active';
  }
  return selector.endsWith(':is([data-disabled],:disabled)') ? 'disabled' : 'rest';
};

const closingIndexOf = (text: string, openIndex: number): number => {
  const depths = Array.from(text).reduce<number[]>(
    (running, char) => [
      ...running,
      (running.at(-1) ?? 0) + (char === '(' ? 1 : 0) - (char === ')' ? 1 : 0),
    ],
    [],
  );
  return depths.findIndex((depth, index) => index >= openIndex && depth === 0);
};

const outsideWhere = (selector: string): string => {
  const compact = compacted(selector);
  return compact.slice(closingIndexOf(compact, ':where'.length) + 1);
};

const looksOf = (variant: string): CssRule[] =>
  VariantRules.filter(rule => rule.selector.includes(`[data-variant='${variant}']`));

const lookOf = (variant: string, kind: LookKind): CssRule | undefined =>
  looksOf(variant).find(rule => kindOf(rule) === kind);

const compactLookOf = (kind: LookKind): CssRule | undefined =>
  CompactRules.find(rule => kindOf(rule) === kind);

const isMatching = (element: FixtureElement, rule: CssRule | undefined): boolean =>
  rule !== undefined && matchesSelector(element, rule.selector);

const matchedVariants = (element: FixtureElement, kind: LookKind): string[] =>
  BoxedVariants.filter(variant => isMatching(element, lookOf(variant, kind)));

interface Fixture {
  readonly attributes: Readonly<Record<string, string>>;
  readonly isDisabled: boolean;
  readonly isPressable: boolean;
  readonly label: string;
  readonly tag: string;
}

const Fixtures: readonly Fixture[] = [
  { attributes: {}, isDisabled: false, isPressable: true, label: 'a button', tag: 'button' },
  { attributes: { href: '/x' }, isDisabled: false, isPressable: true, label: 'a link', tag: 'a' },
  { attributes: {}, isDisabled: false, isPressable: false, label: 'a div', tag: 'div' },
  {
    attributes: { disabled: '' },
    isDisabled: true,
    isPressable: false,
    label: 'a disabled button',
    tag: 'button',
  },
  {
    attributes: { 'data-disabled': '' },
    isDisabled: true,
    isPressable: false,
    label: 'a button marked data-disabled',
    tag: 'button',
  },
  {
    attributes: { 'aria-disabled': 'true' },
    isDisabled: false,
    isPressable: false,
    label: 'a button marked aria-disabled',
    tag: 'button',
  },
];

interface State {
  readonly attributes: Readonly<Record<string, string>>;
  readonly isActive: boolean;
  readonly isHovered: boolean;
  readonly isSelected: boolean;
  readonly label: string;
}

const Hovered = { 'data-test-hover': '' };
const Held = { 'data-test-active': '' };
const Selected = { 'data-selected': '' };

const States: readonly State[] = [
  { attributes: {}, isActive: false, isHovered: false, isSelected: false, label: 'rest' },
  { attributes: Hovered, isActive: false, isHovered: true, isSelected: false, label: 'hovered' },
  {
    attributes: { ...Hovered, ...Held },
    isActive: true,
    isHovered: true,
    isSelected: false,
    label: 'held with the pointer',
  },
  {
    attributes: Held,
    isActive: true,
    isHovered: false,
    isSelected: false,
    label: 'held with the keyboard and not hovered',
  },
  { attributes: Selected, isActive: false, isHovered: false, isSelected: true, label: 'selected' },
  {
    attributes: { 'data-state': 'open' },
    isActive: false,
    isHovered: false,
    isSelected: true,
    label: 'open',
  },
  {
    attributes: { ...Selected, ...Hovered },
    isActive: false,
    isHovered: true,
    isSelected: true,
    label: 'selected and hovered',
  },
  {
    attributes: { ...Selected, ...Hovered, ...Held },
    isActive: true,
    isHovered: true,
    isSelected: true,
    label: 'selected and held',
  },
];

interface Swap {
  readonly attributes: Readonly<Record<string, string>>;
  readonly hasHoverSwap: boolean;
  readonly hoverVariant: string | undefined;
  readonly label: string;
  readonly selectedVariant: string | undefined;
}

const swapsOf = (target: string): readonly Swap[] => [
  {
    attributes: { 'data-hover-variant': target, 'data-selected-variant': target },
    hasHoverSwap: true,
    hoverVariant: target,
    label: `a variant swap to ${target}`,
    selectedVariant: target,
  },
  {
    attributes: { 'data-hover-color': 'success' },
    hasHoverSwap: true,
    hoverVariant: undefined,
    label: 'a color swap alone',
    selectedVariant: undefined,
  },
  {
    attributes: {},
    hasHoverSwap: false,
    hoverVariant: undefined,
    label: 'no swap',
    selectedVariant: undefined,
  },
];

const expectedLook = (
  kind: LookKind,
  source: string,
  swap: Swap,
  state: State,
  fixture: Fixture,
): null | string => {
  const selectedLook = swap.selectedVariant ?? source;
  const baseLook = state.isSelected ? selectedLook : source;
  const swappedLook = swap.hoverVariant ?? source;
  if (kind === 'rest') {
    const isSwapped =
      !state.isSelected && (state.isHovered || state.isActive) && fixture.isPressable;
    return isSwapped ? swappedLook : baseLook;
  }
  if (kind === 'hover') {
    const isShown =
      state.isHovered && fixture.isPressable && (state.isSelected || !swap.hasHoverSwap);
    return isShown ? baseLook : null;
  }
  if (kind === 'active') {
    const isShown = state.isActive && fixture.isPressable;
    return isShown ? (state.isSelected ? selectedLook : swappedLook) : null;
  }
  return fixture.isDisabled ? baseLook : null;
};

const mismatchesOf = (kind: LookKind, fixture: Fixture): string[] =>
  BoxedVariants.flatMap(source =>
    BoxedVariants.flatMap(target =>
      swapsOf(target).flatMap(swap =>
        States.flatMap(state => {
          const matched = matchedVariants(
            elementOf(fixture.tag, {
              ...fixture.attributes,
              ...state.attributes,
              ...swap.attributes,
              'data-color': 'primary',
              'data-variant': source,
            }),
            kind,
          );
          const expected = expectedLook(kind, source, swap, state, fixture);
          const expectedList = expected === null ? [] : [expected];
          return matched.length === expectedList.length &&
            matched.every((variant, index) => variant === expectedList.at(index))
            ? []
            : [
                `${source}, ${swap.label}, ${state.label}: ` +
                  `expected [${expectedList.join(', ')}], got [${matched.join(', ')}]`,
              ];
        }),
      ),
    ),
  );

const FixtureRows = Fixtures.map((fixture): [string, Fixture] => [fixture.label, fixture]);

const NamedVariants = [
  "is-selected (&:is([data-selected], [data-state='open']))",
  "is-selected-hover (&:is([data-selected], [data-state='open']):hover)",
  "is-unselected-hover (&:not([data-selected], [data-state='open']):hover)",
];

describe('the looks of theme/colors/variants.css', () => {
  it.each(Object.values(ColorVariant))(
    'declare the looks of %s inside the components layer',
    variant => {
      const looks = looksOf(variant);
      expect(looks.length).toBeGreaterThan(0);
      expect(looks.map(look => look.layer)).toStrictEqual(looks.map(() => 'components'));
    },
  );

  it.each(BoxedVariants)(
    'declare %s as a rest, hover, active and disabled look in that order',
    variant => {
      expect(looksOf(variant).map(kindOf)).toStrictEqual(LookKinds);
    },
  );

  it('keep [data-color] on every arm that names a variant', () => {
    const unguarded = [...VariantRules, ...CompactRules].filter(
      rule =>
        [...rule.selector.matchAll(VariantArm)].length !==
        [...rule.selector.matchAll(GuardedVariantArm)].length,
    );
    expect(unguarded.map(rule => rule.selector)).toStrictEqual([]);
  });

  it('match nothing on an element that carries a variant and no color', () => {
    const matches = BoxedVariants.flatMap(variant =>
      States.flatMap(state =>
        LookKinds.filter(kind =>
          isMatching(
            elementOf('button', {
              ...state.attributes,
              'data-hover-variant': variant,
              'data-selected-variant': variant,
              'data-variant': variant,
            }),
            lookOf(variant, kind),
          ),
        ),
      ),
    );
    expect(matches).toStrictEqual([]);
  });

  it('end every role variable chain in a resting role', () => {
    const lastRoles = VariantRules.flatMap(rule =>
      rule.declarations
        .split(';')
        .filter(declaration => declaration.includes('var(--role-'))
        .map(declaration => [...declaration.matchAll(RoleName)].at(-1)?.at(1) ?? ''),
    );
    expect(lastRoles.length).toBeGreaterThan(0);
    expect(lastRoles.filter(role => !RestingRoles.has(role))).toStrictEqual([]);
  });

  it.each(BoxedVariants)(
    'read the %s disabled look from -disabled roles that fall back to the resting one',
    variant => {
      const disabled = lookOf(variant, 'disabled');
      const chains = [...(disabled?.declarations ?? '').matchAll(DisabledChain)];
      expect(chains.length).toBeGreaterThan(0);
      expect(chains.filter(chain => chain.at(1) !== chain.at(2))).toStrictEqual([]);
    },
  );

  it.each(Object.values(ColorVariant))(
    'wrap every selector of %s in :where() so no look outranks another',
    variant => {
      const unwrapped = looksOf(variant).filter(
        rule => !compacted(rule.selector).startsWith(':where('),
      );
      expect(unwrapped.map(rule => rule.selector)).toStrictEqual([]);
    },
  );

  it.each(Object.values(ColorVariant))(
    'give the hover and active looks of %s equal specificity, with active later',
    variant => {
      const hover = lookOf(variant, 'hover');
      const active = lookOf(variant, 'active');
      const hoverIndex = VariantRules.findIndex(rule => rule === hover);
      const activeIndex = VariantRules.findIndex(rule => rule === active);
      expect(outsideWhere(hover?.selector ?? '')).toBe(':hover');
      expect(outsideWhere(active?.selector ?? '')).toBe(':active');
      expect(hoverIndex).toBeGreaterThanOrEqual(0);
      expect(activeIndex).toBeGreaterThan(hoverIndex);
    },
  );

  it.each(FixtureRows)(
    'match exactly the rest look each state selects, for every variant pair and swap, on %s',
    (_label, fixture) => {
      expect(mismatchesOf('rest', fixture)).toStrictEqual([]);
    },
  );

  it.each(FixtureRows)(
    'match a hover look only where the base look shows its own hover, on %s',
    (_label, fixture) => {
      expect(mismatchesOf('hover', fixture)).toStrictEqual([]);
    },
  );

  it.each(FixtureRows)(
    'match the active look of the look a held control shows, hovered or not, on %s',
    (_label, fixture) => {
      expect(mismatchesOf('active', fixture)).toStrictEqual([]);
    },
  );

  it.each(FixtureRows)(
    'match the disabled look of the base or selected look of a disabled control, on %s',
    (_label, fixture) => {
      expect(mismatchesOf('disabled', fixture)).toStrictEqual([]);
    },
  );
});

describe('the bare and inline looks of theme/colors/variants.css', () => {
  const unboxedVariants = [ColorVariant.Bare, ColorVariant.Inline];

  it.each(unboxedVariants)('declare %s with a rest, hover, active and disabled look', variant => {
    expect(looksOf(variant).map(kindOf)).toStrictEqual(LookKinds);
  });

  it.each(unboxedVariants)(
    'stand the %s hover down only for a hover color on an unselected control',
    variant => {
      const hover = lookOf(variant, 'hover');
      const base = { 'data-color': 'primary', 'data-test-hover': '', 'data-variant': variant };
      const swapped = { ...base, 'data-hover-color': 'success' };
      expect(isMatching(elementOf('button', base), hover)).toBe(true);
      expect(
        isMatching(elementOf('button', { ...base, 'data-hover-variant': 'solid' }), hover),
      ).toBe(true);
      expect(isMatching(elementOf('button', swapped), hover)).toBe(false);
      expect(isMatching(elementOf('button', { ...swapped, ...Selected }), hover)).toBe(true);
      expect(isMatching(elementOf('div', base), hover)).toBe(false);
    },
  );

  it.each(unboxedVariants)('match the %s active look on a held pressable control only', variant => {
    const active = lookOf(variant, 'active');
    const held = { 'data-color': 'primary', 'data-test-active': '', 'data-variant': variant };
    expect(isMatching(elementOf('button', held), active)).toBe(true);
    expect(isMatching(elementOf('a', { ...held, href: '/x' }), active)).toBe(true);
    expect(isMatching(elementOf('button', { ...held, 'data-disabled': '' }), active)).toBe(false);
    expect(isMatching(elementOf('div', held), active)).toBe(false);
  });

  it.each(unboxedVariants)('match the %s disabled look on a disabled control', variant => {
    const disabled = lookOf(variant, 'disabled');
    const attributes = { 'data-color': 'primary', 'data-variant': variant };
    expect(isMatching(elementOf('button', { ...attributes, disabled: '' }), disabled)).toBe(true);
    expect(isMatching(elementOf('button', { ...attributes, 'data-disabled': '' }), disabled)).toBe(
      true,
    );
    expect(isMatching(elementOf('button', attributes), disabled)).toBe(false);
  });

  it('keep the inline underline on hover', () => {
    const hover = lookOf(ColorVariant.Inline, 'hover');
    expect(hover?.declarations).toContain('text-decoration-line: underline');
  });
});

describe('the compact look of components/badges.css', () => {
  const compact = { 'data-color': 'primary', 'data-slot': 'badge', 'data-variant': 'compact' };
  const compactRest = compactLookOf('rest');
  const compactHover = compactLookOf('hover');
  const compactActive = compactLookOf('active');

  it('declare a rest, hover and active rule inside the components layer', () => {
    expect(CompactRules.map(kindOf)).toStrictEqual(['rest', 'hover', 'active']);
    expect(CompactRules.map(rule => rule.layer)).toStrictEqual(
      CompactRules.map(() => 'components'),
    );
  });

  it('match a colored compact badge at rest, and a badge with no color not at all', () => {
    const uncolored = { 'data-slot': 'badge', 'data-variant': 'compact' };
    expect(isMatching(elementOf('span', compact), compactRest)).toBe(true);
    expect(isMatching(elementOf('span', uncolored), compactRest)).toBe(false);
  });

  it('stand the hover down under a hover color, unless the badge is selected', () => {
    const hovered = { ...compact, ...Hovered };
    const swapped = { ...hovered, 'data-hover-color': 'success' };
    expect(isMatching(elementOf('button', hovered), compactHover)).toBe(true);
    expect(isMatching(elementOf('button', swapped), compactHover)).toBe(false);
    expect(isMatching(elementOf('button', { ...swapped, ...Selected }), compactHover)).toBe(true);
  });

  it('match hover and active only on a pressable, enabled badge', () => {
    const held = { ...compact, ...Hovered, ...Held };
    expect(isMatching(elementOf('button', held), compactActive)).toBe(true);
    expect(isMatching(elementOf('span', held), compactActive)).toBe(false);
    expect(
      isMatching(elementOf('button', { ...held, 'aria-disabled': 'true' }), compactHover),
    ).toBe(false);
    expect(isMatching(elementOf('button', { ...held, disabled: '' }), compactActive)).toBe(false);
  });
});

describe('the named variants of theme/index.css', () => {
  it.each(NamedVariants)('declare @custom-variant %s', declaration => {
    expect(readStylesheet('theme/index.css')).toContain(`@custom-variant ${declaration};`);
  });
});
