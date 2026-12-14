import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeAll, describe, expect, it } from 'vitest';

import type { SidebarItemForm } from '../types';

import { TooltipProvider } from '../../../floating';
import { SidebarItemTooltip } from '../items/SidebarItemTooltip';
import { Sidebar } from '../Sidebar';
import { SidebarItemForms, SidebarItemPart } from '../types';

const SilentSlimForm: SidebarItemForm = { parts: [SidebarItemPart.Icon], tooltip: false };

const noop = (): void => undefined;

describe('SidebarItemTooltip', () => {
  beforeAll(() => {
    global.ResizeObserver = class {
      disconnect = noop;
      observe = noop;
      unobserve = noop;
    };
  });

  it.each<[string, SidebarItemForm]>([
    ['a form that includes the label part', SidebarItemForms.Expanded],
    ['the icon-only form when its tooltip is declined', SilentSlimForm],
  ])('returns its children untouched under %s', (_label, form) => {
    render(
      <TooltipProvider>
        <Sidebar form={form} width={240}>
          <SidebarItemTooltip description='Recently added' label='Library'>
            <button type='button'>Open</button>
          </SidebarItemTooltip>
        </Sidebar>
      </TooltipProvider>,
    );
    expect(screen.getByRole('button', { name: 'Open' })).not.toHaveAttribute('data-state');
  });

  it('wraps its children in a tooltip trigger under the icon-only form', () => {
    render(
      <TooltipProvider>
        <Sidebar form={SidebarItemForms.Slim} width={240}>
          <SidebarItemTooltip label='Library'>
            <button type='button'>Open</button>
          </SidebarItemTooltip>
        </Sidebar>
      </TooltipProvider>,
    );
    expect(screen.getByRole('button', { name: 'Open' })).toHaveAttribute('data-state', 'closed');
  });

  it('shows the label alone in the tooltip when no description is given', () => {
    render(
      <TooltipProvider>
        <Sidebar form={SidebarItemForms.Slim} width={240}>
          <SidebarItemTooltip label='Library'>
            <button type='button'>Open</button>
          </SidebarItemTooltip>
        </Sidebar>
      </TooltipProvider>,
    );
    fireEvent.focus(screen.getByRole('button', { name: 'Open' }));
    const tooltip = screen.getByRole('tooltip');
    expect(within(tooltip).getByText('Library')).toBeInTheDocument();
    expect(tooltip.textContent).toBe('Library');
  });

  it('adds the description line beneath the label when one is given', () => {
    render(
      <TooltipProvider>
        <Sidebar form={SidebarItemForms.Slim} width={240}>
          <SidebarItemTooltip description='Recently added' label='Library'>
            <button type='button'>Open</button>
          </SidebarItemTooltip>
        </Sidebar>
      </TooltipProvider>,
    );
    fireEvent.focus(screen.getByRole('button', { name: 'Open' }));
    const tooltip = screen.getByRole('tooltip');
    expect(within(tooltip).getByText('Library')).toBeInTheDocument();
    expect(within(tooltip).getByText('Recently added')).toBeInTheDocument();
    expect(tooltip.textContent).toBe('LibraryRecently added');
  });
});
