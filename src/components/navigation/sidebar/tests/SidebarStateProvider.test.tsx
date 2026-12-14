import type { FC } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useSidebarState } from '../hooks/use-sidebar-state';
import { SidebarStateProvider } from '../providers/SidebarStateProvider';

const OpenStateReadout: FC = () => (
  <span data-testid='readout'>{String(useSidebarState().isOpen)}</span>
);

describe('SidebarStateProvider', () => {
  it('starts closed when it is told nothing', () => {
    render(
      <SidebarStateProvider>
        <OpenStateReadout />
      </SidebarStateProvider>,
    );
    expect(screen.getByTestId('readout')).toHaveTextContent('false');
  });

  it('starts open when it is told to', () => {
    render(
      <SidebarStateProvider isInitiallyOpen>
        <OpenStateReadout />
      </SidebarStateProvider>,
    );
    expect(screen.getByTestId('readout')).toHaveTextContent('true');
  });
});
