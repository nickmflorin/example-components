import { describe, expect, it } from 'vitest';

import { forceHiddenOverflow } from '../overflow';

describe('forceHiddenOverflow', () => {
  it.each<{ readonly callerClassName: string; readonly label: string }>([
    { callerClassName: 'overflow-y-auto', label: 'a scrolling overflow' },
    { callerClassName: 'overflow-visible', label: 'a visible overflow' },
    { callerClassName: 'overflow-auto', label: 'an automatic overflow' },
  ])('displaces $label passed by the caller', ({ callerClassName }) => {
    const classes = forceHiddenOverflow('flex grow', callerClassName).split(' ');
    expect(classes).toContain('overflow-hidden');
    expect(classes).not.toContain(callerClassName);
  });

  it('composes the overflow class last', () => {
    expect(forceHiddenOverflow('flex grow', 'overflow-y-auto')).toBe(
      'relative flex grow overflow-hidden',
    );
  });

  it('keeps a non-overflow class the caller passed alongside a conflicting one', () => {
    const classes = forceHiddenOverflow('flex grow', 'overflow-y-auto rounded-lg').split(' ');
    expect(classes).toContain('rounded-lg');
    expect(classes).toContain('overflow-hidden');
    expect(classes).not.toContain('overflow-y-auto');
  });

  it.each<{ readonly classNames: (string | undefined)[]; readonly label: string }>([
    { classNames: [undefined, 'flex grow'], label: 'the first argument' },
    { classNames: ['flex grow', undefined], label: 'the last argument' },
    { classNames: ['flex', undefined, 'grow'], label: 'an argument between two others' },
  ])('skips an undefined passed as $label', ({ classNames }) => {
    expect(forceHiddenOverflow(...classNames)).toBe('relative flex grow overflow-hidden');
  });

  it('preserves the order of the classes it was passed', () => {
    expect(forceHiddenOverflow('flex', 'grow', 'rounded-lg')).toBe(
      'relative flex grow rounded-lg overflow-hidden',
    );
  });

  it('lets a later class win a conflict with an earlier one', () => {
    expect(forceHiddenOverflow('min-w-0', 'min-w-full')).toBe(
      'relative min-w-full overflow-hidden',
    );
  });

  it('carries only the containing block and the overflow class when it is passed nothing', () => {
    expect(forceHiddenOverflow()).toBe('relative overflow-hidden');
  });

  it('positions the region so that it is the containing block of what it clips', () => {
    expect(forceHiddenOverflow('flex grow').split(' ')).toContain('relative');
  });

  it("yields the containing block to a caller's own position", () => {
    const classes = forceHiddenOverflow('flex grow', 'absolute').split(' ');
    expect(classes).toContain('absolute');
    expect(classes).not.toContain('relative');
  });
});
