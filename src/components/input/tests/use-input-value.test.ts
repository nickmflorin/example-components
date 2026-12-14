import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { InputValuePrimitive, UseInputValueParams } from '../hooks/use-input-value';

import { useInputValue } from '../hooks/use-input-value';

const OptimisticParams: UseInputValueParams<null | string> = {
  defaultValue: null,
  isOptimistic: true,
  value: 'simone',
};

const OptimisticArrayParams: UseInputValueParams<readonly string[]> = {
  defaultValue: [],
  isOptimistic: true,
  value: ['andrew'],
};

const ControlledParams: UseInputValueParams<null | string> = {
  defaultValue: null,
  value: 'simone',
};

const UncontrolledParams: UseInputValueParams<null | string> = { defaultValue: null };

describe('useInputValue', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each<[string, InputValuePrimitive]>([
    ['a string', 'andrew'],
    ['an empty string', ''],
    ['a null', null],
    ['a number', 0],
    ['a boolean', false],
  ])('returns %s default value while uncontrolled', (_case, defaultValue) => {
    const { result } = renderHook(() => useInputValue({ defaultValue }));
    expect(result.current[0]).toStrictEqual(defaultValue);
  });

  it('returns an array default value while uncontrolled', () => {
    const { result } = renderHook(() =>
      useInputValue<readonly string[]>({ defaultValue: ['andrew', 'simone'] }),
    );
    expect(result.current[0]).toStrictEqual(['andrew', 'simone']);
  });

  it('holds its own value once set while uncontrolled', () => {
    const { result } = renderHook(() => useInputValue<null | string>({ defaultValue: null }));
    act(() => result.current[1]('jordan'));
    expect(result.current[0]).toBe('jordan');
  });

  it('sets a null while uncontrolled, since null is a value rather than an absence', () => {
    const { result } = renderHook(() => useInputValue<null | string>({ defaultValue: 'andrew' }));
    act(() => result.current[1](null));
    expect(result.current[0]).toBeNull();
  });

  it('keeps the setter stable while an uncontrolled value changes', () => {
    const { result } = renderHook(() => useInputValue<null | string>({ defaultValue: null }));
    const setValue = result.current[1];
    act(() => result.current[1]('jordan'));
    expect(result.current[1]).toBe(setValue);
  });

  it('returns the caller value rather than the default value once a value is passed', () => {
    const { result } = renderHook(() =>
      useInputValue<null | string>({ defaultValue: 'andrew', value: 'simone' }),
    );
    expect(result.current[0]).toBe('simone');
  });

  it('treats a null value as controlled rather than as an absent one', () => {
    const { result } = renderHook(() =>
      useInputValue<null | string>({ defaultValue: 'andrew', value: null }),
    );
    act(() => result.current[1]('jordan'));
    expect(result.current[0]).toBeNull();
  });

  it('leaves a controlled value where the caller put it', () => {
    const { result } = renderHook(() =>
      useInputValue<null | string>({ defaultValue: 'andrew', value: 'simone' }),
    );
    act(() => result.current[1]('jordan'));
    expect(result.current[0]).toBe('simone');
  });

  it.each<[string, UseInputValueParams<null | string>]>([
    ['an uncontrolled', { defaultValue: 'andrew' }],
    ['a controlled', { defaultValue: null, value: 'simone' }],
    ['a controlled and optimistic', OptimisticParams],
  ])('reports the value set on %s input through onChange', (_case, params) => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useInputValue({ ...params, onChange }));
    act(() => result.current[1]('jordan'));
    expect(onChange).toHaveBeenCalledWith('jordan');
  });

  it('shows an optimistic value before the controlled caller has caught up with it', () => {
    const { result } = renderHook(() => useInputValue(OptimisticParams));
    act(() => result.current[1]('jordan'));
    expect(result.current[0]).toBe('jordan');
  });

  it.each<[string, null | string]>([
    ['confirms it', 'jordan'],
    ['answers with something else entirely', 'andrew'],
    ['answers with a null', null],
  ])('retires the optimistic value once the caller %s', (_case, answer) => {
    const { rerender, result } = renderHook(params => useInputValue(params), {
      initialProps: OptimisticParams,
    });
    act(() => result.current[1]('jordan'));
    rerender({ ...OptimisticParams, value: answer });
    expect(result.current[0]).toBe(answer);
  });

  it('does not revive a retired optimistic value when the caller returns to it', () => {
    const { rerender, result } = renderHook(params => useInputValue(params), {
      initialProps: OptimisticParams,
    });
    act(() => result.current[1]('jordan'));
    rerender({ ...OptimisticParams, value: 'andrew' });
    rerender({ ...OptimisticParams, value: 'simone' });
    expect(result.current[0]).toBe('simone');
  });

  it('keeps an optimistic value when the caller echoes an equal but newly built array', () => {
    const { rerender, result } = renderHook(params => useInputValue(params), {
      initialProps: OptimisticArrayParams,
    });
    act(() => result.current[1](['andrew', 'jordan']));
    rerender({ ...OptimisticArrayParams, value: ['andrew'] });
    expect(result.current[0]).toStrictEqual(['andrew', 'jordan']);
  });

  it('retires an optimistic value once the caller array differs in its contents', () => {
    const { rerender, result } = renderHook(params => useInputValue(params), {
      initialProps: OptimisticArrayParams,
    });
    act(() => result.current[1](['andrew', 'jordan']));
    rerender({ ...OptimisticArrayParams, value: ['simone'] });
    expect(result.current[0]).toStrictEqual(['simone']);
  });

  it.each<[string, UseInputValueParams<null | string>, UseInputValueParams<null | string>]>([
    ['uncontrolled to controlled', UncontrolledParams, ControlledParams],
    ['controlled to uncontrolled', ControlledParams, UncontrolledParams],
  ])('warns when the input changes from %s', (transition, initialProps, nextProps) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { rerender } = renderHook(params => useInputValue(params), { initialProps });
    rerender(nextProps);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining(transition));
  });

  it('stays quiet while a controlled value changes without changing modes', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { rerender } = renderHook(params => useInputValue(params), {
      initialProps: ControlledParams,
    });
    rerender({ ...ControlledParams, value: 'andrew' });
    expect(warn).not.toHaveBeenCalled();
  });
});
