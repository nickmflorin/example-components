import type { FC, ReactNode } from 'react';

import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { SidebarCloseReason } from '../context';
import { useSidebarState } from '../hooks';
import { SidebarStateProvider } from '../providers';

const TestSidebarStateProvider: FC<{ readonly children: ReactNode }> = ({ children }) => (
  <SidebarStateProvider>{children}</SidebarStateProvider>
);

describe('useSidebarState', () => {
  it('throws when it is called outside a provider', () => {
    expect(() => renderHook(() => useSidebarState())).toThrow(
      'A sidebar drawer and its trigger must be rendered inside a sidebar state provider.',
    );
  });

  it('starts closed', () => {
    const { result } = renderHook(() => useSidebarState(), {
      wrapper: TestSidebarStateProvider,
    });
    expect(result.current.isOpen).toBe(false);
  });

  it.each<[string, 'close' | 'closeForNavigation' | 'open' | 'toggle', boolean]>([
    ['open', 'open', true],
    ['close', 'close', false],
    ['closeForNavigation', 'closeForNavigation', false],
    ['toggle', 'toggle', true],
  ])('reports %s from a closed drawer', (_label, method, expected) => {
    const { result } = renderHook(() => useSidebarState(), {
      wrapper: TestSidebarStateProvider,
    });
    act(() => {
      result.current[method]();
    });
    expect(result.current.isOpen).toBe(expected);
  });

  it('reports no close reason while the drawer is open, because it has not closed', () => {
    expect.assertions(1);
    const { result } = renderHook(() => useSidebarState(), {
      wrapper: TestSidebarStateProvider,
    });
    act(() => {
      result.current.open();
    });
    expect(result.current.closeReason).toBeNull();
  });

  it.each<[string, 'close' | 'closeForNavigation' | 'toggle', SidebarCloseReason]>([
    ['a dismissal', 'close', SidebarCloseReason.Dismissed],
    ['a pick', 'closeForNavigation', SidebarCloseReason.Navigated],
    ['a toggle, which is a dismissal', 'toggle', SidebarCloseReason.Dismissed],
  ])('reports %s as the reason it closed', (_label, method, expected) => {
    expect.assertions(1);
    const { result } = renderHook(() => useSidebarState(), {
      wrapper: TestSidebarStateProvider,
    });
    act(() => {
      result.current.open();
    });
    act(() => {
      result.current[method]();
    });
    expect(result.current.closeReason).toBe(expected);
  });

  it('toggles back to closed from an open drawer', () => {
    const { result } = renderHook(() => useSidebarState(), {
      wrapper: TestSidebarStateProvider,
    });
    act(() => {
      result.current.open();
    });
    act(() => {
      result.current.toggle();
    });
    expect(result.current.isOpen).toBe(false);
  });
});
