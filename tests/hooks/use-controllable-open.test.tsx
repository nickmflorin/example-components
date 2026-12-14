import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { ControllableOpenProps } from '@/hooks/use-controllable-open';
import { useControllableOpen } from '@/hooks/use-controllable-open';

describe('useControllableOpen', () => {
  describe('uncontrolled', () => {
    it.each<[string, ControllableOpenProps, boolean]>([
      ['starts closed by default', {}, false],
      ['starts open when defaultIsOpen is true', { defaultIsOpen: true }, true],
      ['starts closed when defaultIsOpen is false', { defaultIsOpen: false }, false],
    ])('%s', (_label, props, expected) => {
      const { result } = renderHook(() => useControllableOpen(props));
      expect(result.current[0]).toBe(expected);
    });

    it('updates the state and reports the change to onOpenChange', () => {
      const onOpenChange = vi.fn();
      const { result } = renderHook(() => useControllableOpen({ onOpenChange }));
      act(() => result.current[1](true));
      expect(result.current[0]).toBe(true);
      expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
    });

    it('updates the state when no onOpenChange is passed', () => {
      const { result } = renderHook(() => useControllableOpen({ defaultIsOpen: true }));
      act(() => result.current[1](false));
      expect(result.current[0]).toBe(false);
    });
  });

  describe('controlled', () => {
    it('resolves to the isOpen the parent passes', () => {
      const { result } = renderHook(() =>
        useControllableOpen({ isOpen: true, onOpenChange: vi.fn() }),
      );
      expect(result.current[0]).toBe(true);
    });

    it('only reports the change to onOpenChange and leaves the state alone', () => {
      const onOpenChange = vi.fn();
      const { result } = renderHook(() => useControllableOpen({ isOpen: false, onOpenChange }));
      act(() => result.current[1](true));
      expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
      expect(result.current[0]).toBe(false);
    });

    it('changes the state only when the parent passes a new isOpen', () => {
      const initialProps: ControllableOpenProps = { isOpen: false, onOpenChange: vi.fn() };
      const { rerender, result } = renderHook(
        (props: ControllableOpenProps) => useControllableOpen(props),
        {
          initialProps,
        },
      );
      act(() => result.current[1](true));
      expect(result.current[0]).toBe(false);
      rerender({ isOpen: true, onOpenChange: vi.fn() });
      expect(result.current[0]).toBe(true);
    });
  });

  it('returns the same setter across renders while its inputs are unchanged', () => {
    const onOpenChange = vi.fn();
    const { rerender, result } = renderHook(() => useControllableOpen({ onOpenChange }));
    const first = result.current[1];
    rerender();
    expect(result.current[1]).toBe(first);
  });
});
