import type { ReactNode } from 'react';
import { MemoryRouter, useNavigate } from 'react-router';

import { renderHook } from '@testing-library/react';
import { useLocale } from 'react-intlayer';
import { describe, expect, it, vi } from 'vitest';

import { useLocalizedNavigate } from './use-localized-navigate';

const navigateSpy = vi.fn();
vi.mock('react-router', async importOriginal => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useNavigate: vi.fn(),
}));

const wrapper = ({ children }: { children: ReactNode }) => <MemoryRouter>{children}</MemoryRouter>;

describe('useLocalizedNavigate', () => {
  it('navigates to the unprefixed path for the default locale', () => {
    vi.mocked(useNavigate).mockReturnValue(navigateSpy);
    const { result } = renderHook(() => useLocalizedNavigate(), { wrapper });
    result.current('/items', { replace: true });
    expect(navigateSpy).toHaveBeenCalledWith('/items', { replace: true });
  });

  it('returns a referentially stable function across re-renders', () => {
    vi.mocked(useNavigate).mockReturnValue(navigateSpy);
    const { rerender, result } = renderHook(() => useLocalizedNavigate(), { wrapper });
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
  });

  it('navigates to the locale-prefixed path for non-default locales', () => {
    vi.mocked(useNavigate).mockReturnValue(navigateSpy);
    vi.mocked(useLocale).mockReturnValueOnce({
      availableLocales: ['en', 'ja'],
      locale: 'ja',
      setLocale: vi.fn(),
    } as unknown as ReturnType<typeof useLocale>);
    const { result } = renderHook(() => useLocalizedNavigate(), { wrapper });
    result.current('/items');
    expect(navigateSpy).toHaveBeenCalledWith('/ja/items', undefined);
  });
});
