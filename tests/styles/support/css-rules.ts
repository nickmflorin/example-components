import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { is } from 'css-select';
import { DomUtils, parseDocument } from 'htmlparser2';

/**
 * Defines one style rule of a stylesheet, with the cascade layer it sits in.
 */
export interface CssRule {
  readonly declarations: string;
  readonly layer: null | string;
  readonly selector: string;
}

const StylesDirectory = join(__dirname, '..', '..', '..', 'src', 'styles');

/**
 * Reads a stylesheet of the package's `src/styles` directory.
 *
 * @param {string} relativePath The stylesheet's path, relative to `src/styles`.
 *
 * @returns {string} The stylesheet's text.
 */
export const readStylesheet = (relativePath: string): string =>
  readFileSync(join(StylesDirectory, relativePath), 'utf8');

const withoutComments = (css: string): string => css.replace(/\/\*[\s\S]*?\*\//g, '');

const closingBraceOf = (css: string, openIndex: number): number => {
  let depth = 0;
  for (let index = openIndex; index < css.length; index += 1) {
    if (css.at(index) === '{') {
      depth += 1;
    } else if (css.at(index) === '}') {
      depth -= 1;
      if (depth === 0) {
        return index;
      }
    }
  }
  throw new Error('The stylesheet has an unclosed block.');
};

const scan = (css: string, layer: null | string): CssRule[] => {
  const rules: CssRule[] = [];
  let cursor = 0;
  while (cursor < css.length) {
    const openIndex = css.indexOf('{', cursor);
    const semicolonIndex = css.indexOf(';', cursor);
    if (openIndex === -1) {
      break;
    }
    if (semicolonIndex !== -1 && semicolonIndex < openIndex) {
      cursor = semicolonIndex + 1;
      continue;
    }
    const prelude = css.slice(cursor, openIndex).trim();
    const closeIndex = closingBraceOf(css, openIndex);
    const body = css.slice(openIndex + 1, closeIndex);
    if (prelude.startsWith('@layer')) {
      rules.push(...scan(body, prelude.replace('@layer', '').trim()));
    } else if (prelude.startsWith('@')) {
      rules.push(...scan(body, layer));
    } else {
      rules.push({ declarations: body.trim(), layer, selector: prelude });
    }
    cursor = closeIndex + 1;
  }
  return rules;
};

/**
 * Lists every style rule of a stylesheet, each with the cascade layer it sits in.
 */
export const rulesOf = (css: string): CssRule[] => scan(withoutComments(css), null);

/**
 * Rewrites a selector's hover, active and focus-visible states as marker attributes a spec can set.
 *
 * A parsed fixture cannot be put into those states, so a selector naming one never matches it.
 */
export const matchableSelector = (selector: string): string =>
  selector
    .replaceAll(':hover', '[data-test-hover]')
    .replaceAll(':active', '[data-test-active]')
    .replaceAll(':focus-visible', '[data-test-focus]');

/**
 * Defines a fixture element parsed by htmlparser2, which a stylesheet spec matches selectors on.
 *
 * jsdom's selector engine throws on a complex selector inside `:not()`, which the color and variant
 * stylesheets use, so the fixtures are parsed and matched outside the DOM.
 */
export type FixtureElement = NonNullable<ReturnType<typeof DomUtils.findOne>>;

const attributeText = ([name, value]: readonly [string, string]): string =>
  `${name}="${value.replaceAll('&', '&amp;').replaceAll('"', '&quot;')}"`;

/**
 * Builds a fixture element with the given tag and attributes.
 */
export const elementOf = (
  tag: string,
  attributes: Readonly<Record<string, string>>,
): FixtureElement => {
  const html = `<${tag} ${Object.entries(attributes).map(attributeText).join(' ')}></${tag}>`;
  const { children } = parseDocument(html);
  const element = DomUtils.findOne(() => true, children);
  if (element === null) {
    throw new Error(`The fixture ${html} parsed to no element.`);
  }
  return element;
};

/**
 * Reports whether a fixture element matches a stylesheet selector, with its forced states read from
 * marker attributes.
 */
export const matchesSelector = (element: FixtureElement, selector: string): boolean =>
  is(element, matchableSelector(selector));
