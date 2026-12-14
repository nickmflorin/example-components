import type { FC } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { SidebarItemForm } from '../../../../src/components/navigation/sidebar/types';

import { SidebarStateProvider } from '../../../../src/components/navigation/sidebar/providers';
import { Sidebar } from '../../../../src/components/navigation/sidebar/Sidebar';
import { SidebarContent } from '../../../../src/components/navigation/sidebar/SidebarContent';
import { SidebarDrawer } from '../../../../src/components/navigation/sidebar/SidebarDrawer';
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

const TestSidebarContent: FC<{ readonly form: SidebarItemForm }> = ({ form }) => (
  <Sidebar form={form} width={240}>
    <SidebarContent data-testid='content'>
      <span />
    </SidebarContent>
  </Sidebar>
);

describe('SidebarContent', () => {
  it(
    'scrolls on its own, so a list longer than the viewport stays reachable beneath what the ' +
      'rail pins above it',
    () => {
      expect.assertions(1);
      render(<TestSidebarContent form={SidebarItemForms.Expanded} />);
      expect(screen.getByTestId('content')).toHaveClass('min-h-0', 'overflow-y-auto');
    },
  );

  it('merges the caller class onto the region', () => {
    expect.assertions(1);
    render(
      <Sidebar form={SidebarItemForms.Expanded} width={240}>
        <SidebarContent className='mt-4' data-testid='content'>
          <span />
        </SidebarContent>
      </Sidebar>,
    );
    expect(screen.getByTestId('content')).toHaveClass('mt-4', 'gap-2');
  });

  it.each<[string, SidebarItemForm]>([
    ['the horizontal form', SidebarItemForms.Expanded],
    ['the vertical form', VerticalForm],
  ])('tightens its inset under %s as the rail narrows', (_label, form) => {
    expect.assertions(1);
    render(<TestSidebarContent form={form} />);
    expect(screen.getByTestId('content')).toHaveClass(
      'px-1',
      '@min-sidebar/sidebar:px-1.5',
      '@min-sidebar-wide/sidebar:px-2',
    );
  });

  it('holds its inset under the icon-only form, which has no slack to reclaim', () => {
    expect.assertions(2);
    render(<TestSidebarContent form={SidebarItemForms.Slim} />);
    const content = screen.getByTestId('content');
    expect(content).toHaveClass('px-2');
    expect(content.className).not.toContain('/sidebar:px-');
  });

  it('queries the rail rather than the frame around it, so the frame inset is not counted', () => {
    expect.assertions(1);
    render(<TestSidebarContent form={SidebarItemForms.Expanded} />);
    expect(screen.getByRole('navigation')).toHaveClass('@container/sidebar');
  });

  it('holds a fixed inset in a drawer, which is sized by its sheet rather than by a rail', () => {
    expect.assertions(2);
    render(
      <SidebarStateProvider isInitiallyOpen>
        <SidebarDrawer aria-label='Sections' title='Settings'>
          <SidebarContent data-testid='drawer-content'>
            <span />
          </SidebarContent>
        </SidebarDrawer>
      </SidebarStateProvider>,
    );
    const content = screen.getByTestId('drawer-content');
    expect(content).toHaveClass('px-0');
    expect(content.className).not.toContain('/sidebar:px-');
  });

  it.each<[string, SidebarItemVariant | undefined, string, string]>([
    ['the navigation variant by default', undefined, 'gap-2', 'gap-0'],
    ['the navigation variant when named', SidebarItemVariant.Navigation, 'gap-2', 'gap-0'],
    ['the menu variant', SidebarItemVariant.Menu, 'gap-0', 'gap-2'],
  ])('sets the row gap for %s', (_label, itemVariant, kept, dropped) => {
    render(
      <Sidebar form={SidebarItemForms.Expanded} itemVariant={itemVariant} width={240}>
        <SidebarContent data-testid='content'>
          <span />
        </SidebarContent>
      </Sidebar>,
    );
    expect(screen.getByTestId('content')).toHaveClass(kept);
    expect(screen.getByTestId('content')).not.toHaveClass(dropped);
  });

  it('keeps the rail inset of the menu variant, which the footer shares', () => {
    render(
      <Sidebar form={SidebarItemForms.Slim} itemVariant={SidebarItemVariant.Menu} width={64}>
        <SidebarContent data-testid='content'>
          <span />
        </SidebarContent>
      </Sidebar>,
    );
    expect(screen.getByTestId('content')).toHaveClass('px-2');
  });

  it('keeps the row gap of the navigation variant in a drawer', () => {
    render(
      <SidebarStateProvider isInitiallyOpen>
        <SidebarDrawer aria-label='Sections' title='Settings'>
          <SidebarContent data-testid='drawer-content'>
            <span />
          </SidebarContent>
        </SidebarDrawer>
      </SidebarStateProvider>,
    );
    expect(screen.getByTestId('drawer-content')).toHaveClass('gap-2');
  });

  it('lets a caller override the inset it resolved', () => {
    expect.assertions(1);
    render(
      <Sidebar form={SidebarItemForms.Expanded} width={240}>
        <SidebarContent className='px-4' data-testid='content'>
          <span />
        </SidebarContent>
      </Sidebar>,
    );
    expect(screen.getByTestId('content')).toHaveClass('px-4');
  });
});
