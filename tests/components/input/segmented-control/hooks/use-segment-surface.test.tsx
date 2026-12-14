import type { FC, ReactNode } from 'react';

import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { UseSegmentSurfaceParams } from '../../../../../src/components/input/segmented-control/hooks/use-segment-surface';

import { SegmentedControlProvider } from '../../../../../src/components/input/segmented-control/context';
import { useSegmentSurface } from '../../../../../src/components/input/segmented-control/hooks/use-segment-surface';

const surfaceOf = (
  params: UseSegmentSurfaceParams,
  { isControlDisabled = false }: { readonly isControlDisabled?: boolean } = {},
) => {
  const Wrapper: FC<{ readonly children: ReactNode }> = ({ children }) => (
    <SegmentedControlProvider
      value={{
        isDisabled: isControlDisabled,
        isEqual: false,
        isIconOnly: false,
        labelsByValue: new Map(),
        longestLabelLength: undefined,
        onValueChange: undefined,
        size: 'sm',
        value: 'notes',
      }}
    >
      {children}
    </SegmentedControlProvider>
  );
  return renderHook(() => useSegmentSurface(params), {
    wrapper: Wrapper,
  }).result.current;
};

describe('useSegmentSurface', () => {
  it.each<[string, UseSegmentSurfaceParams, boolean, string, boolean, boolean]>([
    ['idle', { value: 'sessions' }, false, 'idle', false, false],
    ['selected', { value: 'notes' }, false, 'selected', true, false],
    [
      'withheld by the segment',
      { isDisabled: true, value: 'sessions' },
      false,
      'withheld',
      false,
      true,
    ],
    ['withheld by the control', { value: 'sessions' }, true, 'withheld', false, true],
    [
      'selected though withheld by the segment',
      { isDisabled: true, value: 'notes' },
      false,
      'selected',
      true,
      true,
    ],
    ['selected though withheld by the control', { value: 'notes' }, true, 'selected', true, true],
  ])('is %s', (_case, params, isControlDisabled, state, isSelected, isWithheld) => {
    const surface = surfaceOf(params, { isControlDisabled });
    expect(surface.state).toBe(state);
    expect(surface.isSelected).toBe(isSelected);
    expect(surface.isWithheld).toBe(isWithheld);
  });

  it('weights a selected segment and merges the caller class', () => {
    const surface = surfaceOf({ className: 'extra', value: 'notes' });
    expect(surface.className).toContain('font-semibold');
    expect(surface.className).toContain('extra');
  });

  it.each<[string, boolean, string]>([
    ['a withheld segment', false, 'cursor-default'],
    ['a disabled control', true, 'cursor-not-allowed'],
  ])('shows the cursor of %s', (_case, isControlDisabled, cursor) => {
    const surface = surfaceOf(
      { isDisabled: !isControlDisabled, value: 'sessions' },
      { isControlDisabled },
    );
    expect(surface.className).toContain(cursor);
  });
});
