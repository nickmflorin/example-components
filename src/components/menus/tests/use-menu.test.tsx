import type { FC, ReactNode } from 'react';

import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useMenu } from '../hooks/use-menu';
import { Menu } from '../Menu';

const TestMenu: FC<{ readonly children: ReactNode }> = ({ children }) => (
  <Menu defaultValue='andrew'>{children}</Menu>
);

describe('useMenu', () => {
  it('reads the value and query of the menu enclosing the caller', () => {
    const { result } = renderHook(() => useMenu(), { wrapper: TestMenu });
    expect(result.current).toStrictEqual(
      expect.objectContaining({ normalizedQuery: '', query: '', value: 'andrew' }),
    );
  });

  it('throws outside a Menu, since a row with no menu has nothing to report a selection to', () => {
    expect(() => renderHook(() => useMenu())).toThrow('useMenu requires a Menu');
  });
});
