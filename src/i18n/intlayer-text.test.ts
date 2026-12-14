import { createElement, Fragment } from 'react';

import { describe, expect, it } from 'vitest';

import { intlayerText } from './intlayer-text';

describe('intlayerText', () => {
  it('returns strings unchanged', () => {
    expect(intlayerText('hello')).toBe('hello');
  });

  it('stringifies numbers and booleans', () => {
    expect(intlayerText(42)).toBe('42');
    expect(intlayerText(true)).toBe('true');
  });

  it('returns empty string for null and undefined', () => {
    expect(intlayerText(null)).toBe('');
    expect(intlayerText(undefined)).toBe('');
  });

  it('unwraps nested .value wrappers', () => {
    expect(intlayerText({ value: { value: 'deep' } })).toBe('deep');
  });

  it('flattens React elements to their text content', () => {
    const el = createElement(Fragment, null, 'a', createElement('b', null, 'b'), 1);
    expect(intlayerText(el)).toBe('ab1');
  });

  it('handles elements without children', () => {
    expect(intlayerText(createElement('br'))).toBe('');
  });

  it('ignores boolean and null children inside elements', () => {
    const el = createElement(Fragment, null, 'x', null, false);
    expect(intlayerText(el)).toBe('x');
  });

  it('returns empty string for unresolvable objects', () => {
    expect(intlayerText({ foo: 'bar' })).toBe('');
  });

  it('returns empty string for an element whose child is a non-element object', () => {
    expect(intlayerText(createElement('span', null, { weird: true } as never))).toBe('');
  });

  it('returns empty string for a null .value', () => {
    expect(intlayerText({ value: null })).toBe('');
  });

  it('bails out on pathological .value nesting depth', () => {
    let deep: Record<string, unknown> = { value: 'bottom' };
    for (let i = 0; i < 20; i++) {
      deep = { value: deep };
    }
    expect(intlayerText(deep)).toBe('');
  });
});
