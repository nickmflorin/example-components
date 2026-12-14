import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useActiveValue } from '../use-active-value';

describe('useActiveValue', () => {
  it('starts on the default value and follows the reader when nothing controls it', () => {
    const { result } = renderHook(() => useActiveValue({ defaultValue: 'saved' }));
    expect(result.current.activeValue).toBe('saved');

    act(() => result.current.select('artifacts'));
    expect(result.current.activeValue).toBe('artifacts');
  });

  it('takes the controlled value when the reader has picked nothing', () => {
    const { result } = renderHook(() =>
      useActiveValue({ defaultValue: 'saved', value: 'reading' }),
    );
    expect(result.current.activeValue).toBe('reading');
  });

  it('holds the pick optimistically until the controlled value catches up with it', () => {
    const { rerender, result } = renderHook(props => useActiveValue(props), {
      initialProps: { defaultValue: 'saved', value: 'saved' },
    });

    act(() => result.current.select('reading'));
    expect(result.current.activeValue).toBe('reading');

    rerender({ defaultValue: 'saved', value: 'reading' });
    expect(result.current.activeValue).toBe('reading');
  });

  it('discards the pick when the controlled value moves somewhere else instead', () => {
    const { rerender, result } = renderHook(props => useActiveValue(props), {
      initialProps: { defaultValue: 'saved', value: 'saved' },
    });

    act(() => result.current.select('reading'));
    rerender({ defaultValue: 'saved', value: 'artifacts' });
    expect(result.current.activeValue).toBe('artifacts');
  });

  it('discards the pick when the controlled value returns to the one it was picked against', () => {
    const { rerender, result } = renderHook(props => useActiveValue(props), {
      initialProps: { defaultValue: 'saved', value: 'saved' },
    });

    act(() => result.current.select('reading'));
    rerender({ defaultValue: 'saved', value: 'reading' });
    expect(result.current.activeValue).toBe('reading');

    rerender({ defaultValue: 'saved', value: 'saved' });
    expect(result.current.activeValue).toBe('saved');
  });
});
