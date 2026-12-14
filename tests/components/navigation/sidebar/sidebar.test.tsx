import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import { SidebarInput } from '../../../../src/components/navigation/sidebar/legacy';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from '../../../../src/shadcn/sidebar';

function stubMatchMedia(matches = false) {
  Object.defineProperty(window, 'innerWidth', {
    configurable: true,
    value: matches ? 500 : 1024,
    writable: true,
  });
  vi.stubGlobal(
    'matchMedia',
    vi.fn().mockReturnValue({
      addEventListener: vi.fn(),
      matches,
      removeEventListener: vi.fn(),
    }),
  );
}

const sidebarFrame = (): HTMLElement | undefined =>
  within(screen.getByTestId('provider')).getAllByRole('generic').at(0);

const renderShell = (props: { defaultOpen?: boolean; open?: boolean } = {}) => {
  stubMatchMedia();
  return render(
    <SidebarProvider data-testid='provider' {...props}>
      <Sidebar>
        <SidebarHeader>header</SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Group</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive tooltip='Item'>
                    Item
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
            <SidebarGroupAction>Action</SidebarGroupAction>
          </SidebarGroup>
          <SidebarSeparator data-testid='separator' />
        </SidebarContent>
        <SidebarFooter>footer</SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <SidebarTrigger />
        main
      </SidebarInset>
    </SidebarProvider>,
  );
};

describe('Sidebar', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
    Element.prototype.hasPointerCapture = vi.fn(() => false);
    Element.prototype.releasePointerCapture = vi.fn();
    global.ResizeObserver = class {
      disconnect = vi.fn();
      observe = vi.fn();
      unobserve = vi.fn();
    };
  });

  it('renders header, groups, menu and inset content', () => {
    renderShell();
    expect(screen.getByText('header')).toBeInTheDocument();
    expect(screen.getByText('Group')).toBeInTheDocument();
    expect(screen.getByText('Item')).toBeInTheDocument();
    expect(screen.getByText('main')).toBeInTheDocument();
  });

  it('keeps the inset shrinkable so a wide descendant cannot widen it past its track', () => {
    renderShell();
    /* As a flex item the inset sizes to its content's min-content width, so without min-w-0 a wide
       descendant pushes it past the track; truncating descendants do not prevent that. */
    expect(screen.getByRole('main')).toHaveClass('min-w-0');
  });

  it('keeps the horizontal separator at w-auto so mx-2 cannot overflow SidebarContent', () => {
    renderShell();
    const separator = screen.getByTestId('separator');
    expect(separator).toHaveAttribute('data-slot', 'sidebar-separator');
    expect(separator.className).toContain('data-[orientation=horizontal]:w-auto');
    expect(separator.className).not.toContain('data-[orientation=horizontal]:w-full');
  });

  it('toggles open state via the trigger', () => {
    renderShell();
    const trigger = screen.getByRole('button', { name: /toggle sidebar/i });
    fireEvent.click(trigger);
    expect(sidebarFrame()).toHaveAttribute('data-state', 'collapsed');
  });

  it('supports controlled open prop', () => {
    const { rerender } = renderShell({ open: true });
    expect(sidebarFrame()).toHaveAttribute('data-state', 'expanded');
    rerender(
      <SidebarProvider data-testid='provider' open={false}>
        <Sidebar>
          <SidebarContent />
        </Sidebar>
      </SidebarProvider>,
    );
    expect(sidebarFrame()).toHaveAttribute('data-state', 'collapsed');
  });

  it('calls onOpenChange when toggled', () => {
    const onOpenChange = vi.fn();
    stubMatchMedia();
    render(
      <SidebarProvider onOpenChange={onOpenChange} open>
        <SidebarTrigger />
        <Sidebar>
          <SidebarContent />
        </Sidebar>
      </SidebarProvider>,
    );
    const trigger = screen.getByRole('button', { name: 'Toggle Sidebar' });
    fireEvent.click(trigger);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('renders non-collapsible sidebar', () => {
    stubMatchMedia();
    render(
      <SidebarProvider>
        <Sidebar collapsible='none'>
          <SidebarContent>Fixed</SidebarContent>
        </Sidebar>
      </SidebarProvider>,
    );
    expect(screen.getByText('Fixed')).toBeInTheDocument();
  });

  it('renders SidebarMenuButton with tooltip when collapsed', () => {
    stubMatchMedia();
    render(
      <SidebarProvider defaultOpen={false}>
        <Sidebar>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip='Tip'>Btn</SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>,
    );
    expect(screen.getByText('Btn')).toBeInTheDocument();
  });

  it('renders mobile Sheet when useIsMobile returns true', () => {
    stubMatchMedia(true);
    render(
      <SidebarProvider>
        <SidebarTrigger />
        <Sidebar>
          <SidebarContent>
            <div data-testid='mobile-content'>mobile</div>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>,
    );
    const trigger = screen.getByRole('button', { name: 'Toggle Sidebar' });
    expect(trigger).toBeInTheDocument();
    fireEvent.click(trigger);
    expect(screen.getByTestId('mobile-content')).toBeInTheDocument();
  });

  it('renders SidebarInput', () => {
    stubMatchMedia();
    render(
      <SidebarProvider>
        <Sidebar>
          <SidebarContent>
            <SidebarInput placeholder='Search' />
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>,
    );
    expect(screen.getByPlaceholderText('Search')).toBeInTheDocument();
  });

  it('renders SidebarRail', () => {
    stubMatchMedia();
    render(
      <SidebarProvider>
        <Sidebar>
          <SidebarContent />
          <SidebarRail data-testid='rail' />
        </Sidebar>
      </SidebarProvider>,
    );
    expect(screen.getByTestId('rail')).toHaveAttribute('data-slot', 'sidebar-rail');
  });

  it('renders SidebarMenuSkeleton with and without icon', () => {
    stubMatchMedia();
    render(
      <SidebarProvider>
        <Sidebar>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuSkeleton data-testid='skeleton' showIcon />
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuSkeleton data-testid='skeleton' />
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>,
    );
    const slots = screen.getAllByTestId('skeleton').map(skeleton => skeleton.dataset.slot);
    expect(slots).toStrictEqual(['sidebar-menu-skeleton', 'sidebar-menu-skeleton']);
  });

  it('renders SidebarMenuSub and SidebarMenuSubButton', () => {
    stubMatchMedia();
    render(
      <SidebarProvider>
        <Sidebar>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton>Parent</SidebarMenuButton>
                <SidebarMenuSub>
                  <SidebarMenuSubItem>
                    <SidebarMenuSubButton isActive>Child</SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                </SidebarMenuSub>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>,
    );
    expect(screen.getByText('Child')).toBeInTheDocument();
  });

  it('renders SidebarMenuAction and SidebarMenuBadge', () => {
    stubMatchMedia();
    render(
      <SidebarProvider>
        <Sidebar>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton>Item</SidebarMenuButton>
                <SidebarMenuAction data-testid='action' showOnHover>
                  ...
                </SidebarMenuAction>
                <SidebarMenuBadge data-testid='badge'>5</SidebarMenuBadge>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>,
    );
    expect(screen.getByTestId('action')).toHaveAttribute('data-slot', 'sidebar-menu-action');
    expect(screen.getByTestId('badge')).toHaveAttribute('data-slot', 'sidebar-menu-badge');
  });

  it('keyboard shortcut toggles sidebar', () => {
    stubMatchMedia();
    renderShell();
    fireEvent.keyDown(window, { key: 'b', metaKey: true });
    expect(sidebarFrame()).toHaveAttribute('data-state', 'collapsed');
  });

  it('useSidebar throws outside the provider', () => {
    const Bare = () => {
      useSidebar();
      return null;
    };
    stubMatchMedia();
    expect(() => render(<Bare />)).toThrow(/useSidebar/);
  });

  it('keyboard shortcut toggles sidebar with Ctrl+B', () => {
    stubMatchMedia();
    renderShell();
    fireEvent.keyDown(window, { ctrlKey: true, key: 'b' });
    expect(sidebarFrame()).toHaveAttribute('data-state', 'collapsed');
  });

  it('renders sidebar with side="right"', () => {
    stubMatchMedia();
    render(
      <SidebarProvider data-testid='provider'>
        <Sidebar side='right'>
          <SidebarContent>right content</SidebarContent>
        </Sidebar>
      </SidebarProvider>,
    );
    expect(sidebarFrame()).toHaveAttribute('data-side', 'right');
  });

  it('mobile mode toggles openMobile via setOpenMobile', () => {
    stubMatchMedia(true);
    render(
      <SidebarProvider>
        <SidebarTrigger />
        <Sidebar>
          <SidebarContent>
            <div data-testid='mobile-sidebar'>mobile</div>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>,
    );
    const trigger = screen.getByRole('button', { name: 'Toggle Sidebar' });
    expect(trigger).toBeInTheDocument();
    fireEvent.click(trigger);
    expect(screen.getByTestId('mobile-sidebar')).toBeInTheDocument();
    fireEvent.click(trigger);
  });

  it('renders SidebarMenuSubButton with size variants', () => {
    stubMatchMedia();
    render(
      <SidebarProvider>
        <Sidebar>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuSub>
                  <SidebarMenuSubItem>
                    <SidebarMenuSubButton size='sm'>Small</SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                  <SidebarMenuSubItem>
                    <SidebarMenuSubButton size='md'>Medium</SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                </SidebarMenuSub>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>,
    );
    expect(screen.getByText('Small')).toBeInTheDocument();
    expect(screen.getByText('Medium')).toBeInTheDocument();
  });

  it.each<'floating' | 'inset'>(['floating', 'inset'])(
    'renders sidebar with variant="%s"',
    variant => {
      stubMatchMedia();
      render(
        <SidebarProvider data-testid='provider'>
          <Sidebar variant={variant}>
            <SidebarContent>{variant}</SidebarContent>
          </Sidebar>
        </SidebarProvider>,
      );
      expect(sidebarFrame()).toHaveAttribute('data-variant', variant);
    },
  );

  it('renders SidebarMenuButton with asChild', () => {
    stubMatchMedia();
    render(
      <SidebarProvider>
        <Sidebar>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <a href='/test'>Link Button</a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>,
    );
    expect(screen.getByText('Link Button')).toBeInTheDocument();
  });

  it('renders SidebarMenuAction with asChild', () => {
    stubMatchMedia();
    render(
      <SidebarProvider>
        <Sidebar>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton>Item</SidebarMenuButton>
                <SidebarMenuAction asChild>
                  <a href='/action'>Action Link</a>
                </SidebarMenuAction>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>,
    );
    expect(screen.getByText('Action Link')).toBeInTheDocument();
  });

  it('renders SidebarMenuSubButton with asChild', () => {
    stubMatchMedia();
    render(
      <SidebarProvider>
        <Sidebar>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuSub>
                  <SidebarMenuSubItem>
                    <SidebarMenuSubButton asChild>
                      <a href='/sub'>Sub Link</a>
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                </SidebarMenuSub>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>,
    );
    expect(screen.getByText('Sub Link')).toBeInTheDocument();
  });

  it('handles tooltip as object on SidebarMenuButton', () => {
    stubMatchMedia();
    render(
      <SidebarProvider defaultOpen={false}>
        <Sidebar>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip={{ children: 'Complex Tooltip' }}>Btn</SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>,
    );
    expect(screen.getByText('Btn')).toBeInTheDocument();
  });

  it('ignores non-shortcut keydown events', () => {
    stubMatchMedia();
    renderShell();
    expect(sidebarFrame()).toHaveAttribute('data-state', 'expanded');
    fireEvent.keyDown(window, { key: 'a', metaKey: false });
    expect(sidebarFrame()).toHaveAttribute('data-state', 'expanded');
  });

  it('handles controlled open with function updater', () => {
    stubMatchMedia();
    const handleChange = vi.fn();
    render(
      <SidebarProvider onOpenChange={handleChange} open>
        <SidebarTrigger />
        <Sidebar>
          <SidebarContent>controlled</SidebarContent>
        </Sidebar>
      </SidebarProvider>,
    );
    const trigger = screen.getByRole('button', { name: 'Toggle Sidebar' });
    fireEvent.click(trigger);
    expect(handleChange).toHaveBeenCalledWith(false);
  });

  it('toggles desktop sidebar via toggleSidebar', () => {
    stubMatchMedia(false);
    render(
      <SidebarProvider data-testid='provider'>
        <Sidebar>
          <SidebarContent>desktop</SidebarContent>
        </Sidebar>
        <SidebarTrigger />
      </SidebarProvider>,
    );
    const trigger = screen.getByRole('button', { name: 'Toggle Sidebar' });
    expect(trigger).toBeInTheDocument();
    fireEvent.click(trigger);
    expect(sidebarFrame()).toHaveAttribute('data-state', 'collapsed');
    fireEvent.click(trigger);
    expect(sidebarFrame()).toHaveAttribute('data-state', 'expanded');
  });

  it('renders desktop sidebar when not mobile', () => {
    stubMatchMedia(false);
    render(
      <SidebarProvider>
        <Sidebar data-testid='sidebar'>
          <SidebarContent>
            <div data-testid='desktop-sidebar'>desktop</div>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>,
    );
    const inner = within(screen.getByTestId('sidebar')).getAllByRole('generic').at(0);
    expect(screen.getByTestId('desktop-sidebar')).toBeInTheDocument();
    expect(inner).toHaveAttribute('data-slot', 'sidebar-inner');
    expect(inner).toHaveAttribute('data-sidebar', 'sidebar');
  });

  it('renders SidebarGroupLabel with asChild', () => {
    stubMatchMedia();
    render(
      <SidebarProvider>
        <Sidebar>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel asChild>
                <h2>Custom Label</h2>
              </SidebarGroupLabel>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>,
    );
    expect(screen.getByText('Custom Label')).toBeInTheDocument();
  });

  it('renders SidebarGroupAction with asChild', () => {
    stubMatchMedia();
    render(
      <SidebarProvider>
        <Sidebar>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupAction asChild>
                <a href='/action'>Action Link</a>
              </SidebarGroupAction>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>,
    );
    expect(screen.getByText('Action Link')).toBeInTheDocument();
  });

  it('handles setOpen called with boolean value', () => {
    stubMatchMedia();
    const TestComponent = () => {
      const { setOpen } = useSidebar();
      return (
        <button data-testid='test-setopen' onClick={() => setOpen(false)}>
          Set Closed
        </button>
      );
    };
    render(
      <SidebarProvider data-testid='provider' defaultOpen>
        <Sidebar>
          <SidebarContent>
            <TestComponent />
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>,
    );
    expect(sidebarFrame()).toHaveAttribute('data-state', 'expanded');
    fireEvent.click(screen.getByTestId('test-setopen'));
    expect(sidebarFrame()).toHaveAttribute('data-state', 'collapsed');
  });
});
