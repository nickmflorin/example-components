import type { FC } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { SidebarItemForm } from '../../../../src/components/navigation/sidebar/types';

import { SidebarStateProvider } from '../../../../src/components/navigation/sidebar/providers';
import { Sidebar } from '../../../../src/components/navigation/sidebar/Sidebar';
import { SidebarDrawer } from '../../../../src/components/navigation/sidebar/SidebarDrawer';
import { SidebarFooter } from '../../../../src/components/navigation/sidebar/SidebarFooter';
import {
  SidebarItemForms,
  SidebarItemOrientation,
  SidebarItemPart,
  SidebarItemVariant,
} from '../../../../src/components/navigation/sidebar/types';

const VerticalForm: SidebarItemForm = {
  orientation: SidebarItemOrientation.Vertical,
  parts: [SidebarItemPart.Icon, SidebarItemPart.Label],
};

interface TestSidebarFooterProps {
  readonly className?: string;
  readonly form?: SidebarItemForm;
  readonly itemVariant?: `${SidebarItemVariant}`;
}

const TestSidebarFooter: FC<TestSidebarFooterProps> = ({
  className,
  form = SidebarItemForms.Expanded,
  itemVariant,
}) => (
  <Sidebar form={form} itemVariant={itemVariant} width={240}>
    <SidebarFooter className={className} data-testid='footer'>
      <button type='button'>Sign out</button>
    </SidebarFooter>
  </Sidebar>
);

describe('SidebarFooter', () => {
  it('renders its children at the bottom of the rail', () => {
    render(<TestSidebarFooter />);
    expect(screen.getByTestId('footer')).toHaveAttribute('data-slot', 'sidebar-footer');
    expect(screen.getByTestId('footer')).toHaveClass('mt-auto');
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument();
  });

  it('merges the caller class onto the footer', () => {
    render(<TestSidebarFooter className='pt-4' />);
    expect(screen.getByTestId('footer')).toHaveClass('pt-4', 'flex');
  });

  it('keeps a fixed px-2 inset in the navigation variant, which is the default', () => {
    render(<TestSidebarFooter />);
    const footer = screen.getByTestId('footer');
    expect(footer).toHaveClass('px-2');
    expect(footer.className).not.toContain('/sidebar:px-');
  });

  it('keeps a fixed px-2 inset in a drawer', () => {
    render(
      <SidebarStateProvider isInitiallyOpen>
        <SidebarDrawer aria-label='Sections' title='Settings'>
          <SidebarFooter data-testid='footer' />
        </SidebarDrawer>
      </SidebarStateProvider>,
    );
    expect(screen.getByTestId('footer')).toHaveClass('px-2');
  });

  it.each<[string, SidebarItemForm]>([
    ['the horizontal form', SidebarItemForms.Expanded],
    ['the vertical form', VerticalForm],
  ])('takes the content inset in the menu variant under %s', (_label, form) => {
    render(<TestSidebarFooter form={form} itemVariant={SidebarItemVariant.Menu} />);
    expect(screen.getByTestId('footer')).toHaveClass(
      'px-1',
      '@min-sidebar/sidebar:px-1.5',
      '@min-sidebar-wide/sidebar:px-2',
    );
  });

  it('holds a fixed px-2 inset in the menu variant under the icon-only form', () => {
    render(
      <TestSidebarFooter form={SidebarItemForms.Slim} itemVariant={SidebarItemVariant.Menu} />,
    );
    const footer = screen.getByTestId('footer');
    expect(footer).toHaveClass('px-2');
    expect(footer.className).not.toContain('/sidebar:px-');
  });
});
