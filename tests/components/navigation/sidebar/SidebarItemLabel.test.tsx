import type { FC, ReactNode } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { FontSize } from '../../../../src/appearance/enums';
import { SidebarArrangement } from '../../../../src/components/navigation/sidebar/context/sidebar';
import { SidebarItemLabel } from '../../../../src/components/navigation/sidebar/items/SidebarItemLabel';
import { SidebarProvider } from '../../../../src/components/navigation/sidebar/providers/SidebarProvider';

const TestSidebar: FC<{
  readonly children: ReactNode;
  readonly labelFontSize?: `${FontSize}`;
}> = ({ children, labelFontSize }) => (
  <SidebarProvider isNavigation labelFontSize={labelFontSize} type={SidebarArrangement.Rail}>
    {children}
  </SidebarProvider>
);

describe('SidebarItemLabel', () => {
  it('renders its children in a span carrying its own classes', () => {
    render(
      <TestSidebar>
        <SidebarItemLabel>Library</SidebarItemLabel>
      </TestSidebar>,
    );
    const label = screen.getByText('Library');
    expect(label.tagName).toBe('SPAN');
    expect(label).toHaveClass('truncate', 'text-sm', 'font-semibold');
  });

  it('merges the class it is given, so the caller wins the conflict', () => {
    render(
      <TestSidebar>
        <SidebarItemLabel className='text-base'>Library</SidebarItemLabel>
      </TestSidebar>,
    );
    const label = screen.getByText('Library');
    expect(label).toHaveClass('text-base', 'truncate');
    expect(label).not.toHaveClass('text-sm');
  });

  it('takes the size the sidebar sets for its labels in place of the default', () => {
    render(
      <TestSidebar labelFontSize={FontSize.XsPlus}>
        <SidebarItemLabel>Library</SidebarItemLabel>
      </TestSidebar>,
    );
    const label = screen.getByText('Library');
    expect(label).toHaveClass('text-[13px]/5', 'truncate', 'font-semibold');
    expect(label).not.toHaveClass('text-sm');
  });

  it('lets the size the sidebar sets win over a conflicting class the caller gives', () => {
    render(
      <TestSidebar labelFontSize={FontSize.XsPlus}>
        <SidebarItemLabel className='text-base'>Library</SidebarItemLabel>
      </TestSidebar>,
    );
    const label = screen.getByText('Library');
    expect(label).toHaveClass('text-[13px]/5');
    expect(label).not.toHaveClass('text-base');
  });
});
