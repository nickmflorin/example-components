import type { FC } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { FontSize } from '../../../../src/appearance/enums';
import { SidebarArrangement } from '../../../../src/components/navigation/sidebar/context/sidebar';
import { useSidebar } from '../../../../src/components/navigation/sidebar/hooks/use-sidebar';
import { SidebarProvider } from '../../../../src/components/navigation/sidebar/providers/SidebarProvider';

const LabelFontSizeReadout: FC = () => (
  <span data-testid='label-font-size'>{useSidebar().labelFontSize ?? 'unset'}</span>
);

describe('SidebarProvider', () => {
  it.each([
    ['a rail', SidebarArrangement.Rail],
    ['a drawer', SidebarArrangement.Drawer],
  ] as const)('publishes the label font size it is given on %s', (_label, type) => {
    render(
      <SidebarProvider isNavigation labelFontSize={FontSize.XsPlus} type={type}>
        <LabelFontSizeReadout />
      </SidebarProvider>,
    );
    expect(screen.getByTestId('label-font-size')).toHaveTextContent(FontSize.XsPlus);
  });

  it.each([
    ['a rail', SidebarArrangement.Rail],
    ['a drawer', SidebarArrangement.Drawer],
  ] as const)('publishes no label font size on %s where none is given', (_label, type) => {
    render(
      <SidebarProvider isNavigation type={type}>
        <LabelFontSizeReadout />
      </SidebarProvider>,
    );
    expect(screen.getByTestId('label-font-size')).toHaveTextContent('unset');
  });
});
