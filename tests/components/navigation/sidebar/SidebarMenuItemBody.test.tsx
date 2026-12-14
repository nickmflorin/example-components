import type { FC, ReactNode } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { FontSize } from '../../../../src/appearance/enums';
import { SidebarArrangement } from '../../../../src/components/navigation/sidebar/context/sidebar';
import { SidebarMenuItemBody } from '../../../../src/components/navigation/sidebar/items/SidebarMenuItemBody';
import { SidebarProvider } from '../../../../src/components/navigation/sidebar/providers/SidebarProvider';

const Glyph: FC = () => <svg aria-label='Glyph' />;

const TestSidebar: FC<{
  readonly children: ReactNode;
  readonly labelFontSize?: `${FontSize}`;
}> = ({ children, labelFontSize }) => (
  <SidebarProvider isNavigation labelFontSize={labelFontSize} type={SidebarArrangement.Rail}>
    {children}
  </SidebarProvider>
);

describe('SidebarMenuItemBody', () => {
  it('sizes the label with the size the sidebar sets for its labels', () => {
    render(
      <TestSidebar labelFontSize={FontSize.XsPlus}>
        <SidebarMenuItemBody icon={Glyph} label='Library' />
      </TestSidebar>,
    );
    expect(screen.getByText('Library')).toHaveClass('truncate', 'text-[13px]/5');
  });

  it('adds no size class to the label where the sidebar sets none', () => {
    render(
      <TestSidebar>
        <SidebarMenuItemBody icon={Glyph} label='Library' />
      </TestSidebar>,
    );
    expect(screen.getByText('Library').className).toBe('truncate');
  });
});
