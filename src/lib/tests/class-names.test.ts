import { describe, expect, it } from 'vitest';

import { cn } from '../class-names';

describe('cn', () => {
  it('returns an empty string when called with no arguments', () => {
    expect(cn()).toBe('');
  });

  it('merges multiple class strings', () => {
    expect(cn('foo', 'bar')).toBe('foo bar');
  });

  it('deduplicates tailwind conflicts — last wins', () => {
    expect(cn('text-red-500', 'text-blue-500')).toBe('text-blue-500');
  });

  it('handles conditional class values', () => {
    expect(cn('base', false, 'end')).toBe('base end');
    expect(cn('base', undefined, 'end')).toBe('base end');
    expect(cn('base', null, 'end')).toBe('base end');
  });

  it('handles array inputs', () => {
    expect(cn(['foo', 'bar'])).toBe('foo bar');
  });

  it('handles object inputs', () => {
    expect(cn({ bar: false, baz: true, foo: true })).toBe('baz foo');
  });

  it('merges padding conflicts', () => {
    expect(cn('px-4', 'px-2')).toBe('px-2');
  });

  it('passes through a single class unchanged', () => {
    expect(cn('text-sm')).toBe('text-sm');
  });

  it("reads conversation-wide as a size, so it and Tailwind's own displace each other", () => {
    const variant = '@min-markdown-wide/markdown:';
    expect(cn('text-base', 'text-conversation-wide')).toBe('text-conversation-wide');
    expect(cn(`${variant}text-base`, `${variant}text-conversation-wide`)).toBe(
      `${variant}text-conversation-wide`,
    );
    expect(cn(`${variant}text-conversation-wide`, `${variant}text-base`)).toBe(
      `${variant}text-base`,
    );
  });

  it('lets an outline preset displace the width, colour, style and offset it replaces', () => {
    expect(
      cn('outline-1 outline-black/10 outline-solid outline-offset-[-1px]', 'outline-hover'),
    ).toBe('outline-hover');
  });

  it('keeps the outline longhands beside the system utility, which conflicts with none', () => {
    expect(cn('outline-1 outline-black/10 outline-interactive')).toBe(
      'outline-1 outline-black/10 outline-interactive',
    );
  });

  it('keeps only the last of two outline presets', () => {
    expect(cn('outline-hover', 'outline-focus')).toBe('outline-focus');
  });

  it('keeps the field utilities beside each other and beside a caller padding, in order', () => {
    expect(cn('field-control-scope', 'field-label-align')).toBe(
      'field-control-scope field-label-align',
    );
    expect(cn('field-label-align', 'py-0')).toBe('field-label-align py-0');
    expect(cn('py-0', 'field-label-align')).toBe('py-0 field-label-align');
  });

  it.each<[string, string, string]>([
    ['page-title', 'text-2xl', 'text-page-title'],
    ['page-description', 'text-sm', 'text-page-description'],
  ])(
    'reads the %s size as a size, so a bare Tailwind size displaces it either way round',
    (_label, own, added) => {
      expect(cn(own, added)).toBe(added);
      expect(cn(added, own)).toBe(own);
    },
  );
});
