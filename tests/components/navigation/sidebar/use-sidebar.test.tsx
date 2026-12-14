import type { FC, ReactNode } from 'react';

import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { SidebarContextValue } from '../../../../src/components/navigation/sidebar/context/sidebar';

import {
  SidebarArrangement,
  SidebarContext,
} from '../../../../src/components/navigation/sidebar/context/sidebar';
import { useSidebar } from '../../../../src/components/navigation/sidebar/hooks/use-sidebar';
import {
  SidebarItemForms,
  SidebarItemVariant,
} from '../../../../src/components/navigation/sidebar/types';

const ContextValue: SidebarContextValue = {
  activeValue: 'library',
  form: SidebarItemForms.Expanded,
  isNavigation: true,
  itemClassName: undefined,
  itemVariant: SidebarItemVariant.Navigation,
  select: vi.fn(),
  tooltipSide: 'right',
  type: SidebarArrangement.Rail,
};

const TestSidebarProvider: FC<{ readonly children: ReactNode }> = ({ children }) => (
  <SidebarContext value={ContextValue}>{children}</SidebarContext>
);

describe('useSidebar', () => {
  it('returns the context value of the sidebar enclosing the caller', () => {
    const { result } = renderHook(() => useSidebar(), { wrapper: TestSidebarProvider });
    expect(result.current).toBe(ContextValue);
  });

  it('throws outside a Sidebar, which is a wiring mistake reported where it is made', () => {
    expect(() => renderHook(() => useSidebar())).toThrow(
      'A <SidebarItem /> must be rendered inside a <Sidebar />.',
    );
  });
});
