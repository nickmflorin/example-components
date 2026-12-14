import type { ComponentProps, CSSProperties } from 'react';
import { createContext, use, useCallback, useEffect, useId, useMemo, useState } from 'react';

import { cva } from 'class-variance-authority';
import { PanelLeftIcon } from 'lucide-react';
import { Slot } from 'radix-ui';

import type { VariantProps } from 'class-variance-authority';

import { Button } from '@/components/buttons/legacy/Button';
import { TooltipDelayDuration } from '@/components/floating/tooltip-settings';
import { Input } from '@/components/input/Input';

import { useIsMobile } from '../hooks/use-mobile';
import { cn } from '../lib';

import { Separator } from './separator';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from './sheet';
import { Skeleton } from './skeleton';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './tooltip';

const SIDEBAR_COOKIE_NAME = 'sidebar_state';
const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;
const SIDEBAR_WIDTH = '16rem';
const SIDEBAR_WIDTH_MOBILE = '18rem';
const SIDEBAR_WIDTH_ICON = '3rem';
const SIDEBAR_KEYBOARD_SHORTCUT = 'b';

const FloatingIconWidth =
  'group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]';

type SidebarContextProps = {
  isMobile: boolean;
  open: boolean;
  openMobile: boolean;
  setOpen: (open: boolean) => void;
  setOpenMobile: (open: boolean) => void;
  state: 'collapsed' | 'expanded';
  toggleSidebar: () => void;
};

const SidebarContext = createContext<null | SidebarContextProps>(null);

/**
 * @deprecated
 *   Will soon be replaced with the mechanics of {@link Sidebar} in the components/navigation
 *   directory.
 */
function useSidebar() {
  const context = use(SidebarContext);
  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider.');
  }
  return context;
}

/**
 * Renders the provider of the sidebar's open state.
 *
 * @deprecated
 *   Will soon be replaced with the mechanics of {@link Sidebar} in the components/navigation
 *   directory.
 */
const SidebarProvider = ({
  children,
  className,
  defaultOpen = true,
  onOpenChange: setOpenProp,
  open: openProp,
  style,
  ...props
}: ComponentProps<'div'> & {
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly open?: boolean;
}) => {
  const isMobile = useIsMobile();
  const [openMobile, setOpenMobile] = useState(false);

  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const open = openProp ?? uncontrolledOpen;
  const setOpen = useCallback(
    (value: ((value: boolean) => boolean) | boolean) => {
      const openState = typeof value === 'function' ? value(open) : value;
      if (setOpenProp) {
        setOpenProp(openState);
      } else {
        setUncontrolledOpen(openState);
      }

      const maxAge = `max-age=${SIDEBAR_COOKIE_MAX_AGE}`;
      document.cookie = `${SIDEBAR_COOKIE_NAME}=${openState}; path=/; ${maxAge}`;
    },
    [setOpenProp, open],
  );

  const toggleSidebar = useCallback(
    () => (isMobile ? setOpenMobile(open => !open) : setOpen(open => !open)),
    [isMobile, setOpen, setOpenMobile],
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === SIDEBAR_KEYBOARD_SHORTCUT && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        toggleSidebar();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleSidebar]);

  const state = open ? 'expanded' : 'collapsed';

  const contextValue = useMemo<SidebarContextProps>(
    () => ({
      isMobile,
      open,
      openMobile,
      setOpen,
      setOpenMobile,
      state,
      toggleSidebar,
    }),
    [state, open, setOpen, isMobile, openMobile, setOpenMobile, toggleSidebar],
  );
  return (
    <SidebarContext.Provider value={contextValue}>
      <TooltipProvider delayDuration={TooltipDelayDuration}>
        <div
          className={cn(
            'group/sidebar-wrapper flex min-h-svh w-full has-data-[variant=inset]:bg-sidebar',
            className,
          )}
          data-slot='sidebar-wrapper'
          style={
            {
              '--sidebar-width': SIDEBAR_WIDTH,
              '--sidebar-width-icon': SIDEBAR_WIDTH_ICON,
              ...style,
            } as CSSProperties
          }
          {...props}
        >
          {children}
        </div>
      </TooltipProvider>
    </SidebarContext.Provider>
  );
};

/**
 * Renders the collapsible sidebar panel.
 *
 * @deprecated
 *   Will soon be replaced with the mechanics of {@link Sidebar} in the components/navigation
 *   directory.
 */
const Sidebar = ({
  children,
  className,
  collapsible = 'offcanvas',
  side = 'left',
  variant = 'sidebar',
  ...props
}: ComponentProps<'div'> & {
  readonly collapsible?: 'icon' | 'none' | 'offcanvas';
  readonly side?: 'left' | 'right';
  readonly variant?: 'floating' | 'inset' | 'sidebar';
}) => {
  const { isMobile, openMobile, setOpenMobile, state } = useSidebar();

  if (collapsible === 'none') {
    return (
      <div
        className={cn(
          'flex h-full w-(--sidebar-width) flex-col bg-sidebar text-sidebar-foreground',
          className,
        )}
        data-slot='sidebar'
        {...props}
      >
        {children}
      </div>
    );
  }

  if (isMobile) {
    return (
      <Sheet onOpenChange={setOpenMobile} open={openMobile} {...props}>
        <SheetContent
          className='w-(--sidebar-width) bg-sidebar p-0 text-sidebar-foreground [&>button]:hidden'
          data-mobile='true'
          data-sidebar='sidebar'
          data-slot='sidebar'
          side={side}
          style={
            {
              '--sidebar-width': SIDEBAR_WIDTH_MOBILE,
            } as CSSProperties
          }
        >
          <SheetHeader className='sr-only'>
            <SheetTitle>Sidebar</SheetTitle>
            <SheetDescription>Displays the mobile sidebar.</SheetDescription>
          </SheetHeader>
          <div className='flex h-full w-full flex-col'>{children}</div>
        </SheetContent>
      </Sheet>
    );
  }
  return (
    <div
      className='group peer hidden text-sidebar-foreground md:block'
      data-collapsible={state === 'collapsed' ? collapsible : ''}
      data-side={side}
      data-slot='sidebar'
      data-state={state}
      data-variant={variant}
    >
      <div
        className={cn(
          'relative w-(--sidebar-width) bg-transparent transition-[width] duration-200 ease-linear',
          'group-data-[collapsible=offcanvas]:w-0',
          'group-data-[side=right]:rotate-180',
          variant === 'floating' || variant === 'inset'
            ? 'group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]'
            : 'group-data-[collapsible=icon]:w-(--sidebar-width-icon)',
        )}
        data-slot='sidebar-gap'
      />
      <div
        className={cn(
          'fixed inset-y-0 z-10 hidden h-svh w-(--sidebar-width) transition-[left,right,width]',
          'duration-200 ease-linear',
          'md:flex',
          side === 'left'
            ? 'left-0 group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)]'
            : 'right-0 group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)]',
          variant === 'floating' || variant === 'inset'
            ? ['p-2', FloatingIconWidth]
            : [
                'group-data-[collapsible=icon]:w-(--sidebar-width-icon)',
                'group-data-[side=left]:border-r group-data-[side=right]:border-l',
              ],
          className,
        )}
        data-slot='sidebar-container'
        {...props}
      >
        <div
          className={cn(
            'flex h-full w-full flex-col bg-sidebar',
            'group-data-[variant=floating]:rounded-lg group-data-[variant=floating]:border',
            'group-data-[variant=floating]:border-sidebar-border',
            'group-data-[variant=floating]:shadow-sm',
          )}
          data-sidebar='sidebar'
          data-slot='sidebar-inner'
        >
          {children}
        </div>
      </div>
    </div>
  );
};

/**
 * Renders the button that toggles the sidebar.
 *
 * @deprecated
 *   Will soon be replaced with the mechanics of {@link Sidebar} in the components/navigation
 *   directory.
 */
const SidebarTrigger = ({ className, onClick, ...props }: ComponentProps<typeof Button>) => {
  const { toggleSidebar } = useSidebar();
  return (
    <Button
      className={cn('size-7', className)}
      data-sidebar='trigger'
      data-slot='sidebar-trigger'
      onClick={event => {
        onClick?.(event);
        toggleSidebar();
      }}
      size='icon'
      variant='ghost'
      {...props}
    >
      <PanelLeftIcon />
      <span className='sr-only'>Toggle Sidebar</span>
    </Button>
  );
};

/**
 * Renders the edge strip that toggles the sidebar when clicked.
 *
 * @deprecated
 *   Will soon be replaced with the mechanics of {@link Sidebar} in the components/navigation
 *   directory.
 */
const SidebarRail = ({ className, ...props }: ComponentProps<'button'>) => {
  const { toggleSidebar } = useSidebar();
  return (
    <button
      aria-label='Toggle Sidebar'
      className={cn(
        'absolute inset-y-0 z-20 hidden w-4 -translate-x-1/2 transition-all ease-linear',
        'after:absolute after:inset-y-0 after:left-1/2 after:w-[2px]',
        'hover:after:bg-sidebar-border',
        'group-data-[side=left]:-right-4 group-data-[side=right]:left-0',
        'sm:flex',
        'in-data-[side=left]:cursor-w-resize in-data-[side=right]:cursor-e-resize',
        '[[data-side=left][data-state=collapsed]_&]:cursor-e-resize',
        '[[data-side=right][data-state=collapsed]_&]:cursor-w-resize',
        'hover:group-data-[collapsible=offcanvas]:bg-sidebar',
        'group-data-[collapsible=offcanvas]:translate-x-0',
        'group-data-[collapsible=offcanvas]:after:left-full',
        '[[data-side=left][data-collapsible=offcanvas]_&]:-right-2',
        '[[data-side=right][data-collapsible=offcanvas]_&]:-left-2',
        className,
      )}
      data-sidebar='rail'
      data-slot='sidebar-rail'
      onClick={toggleSidebar}
      tabIndex={-1}
      title='Toggle Sidebar'
      {...props}
    />
  );
};

/**
 * Defines the class that lets the inset shrink to its track.
 *
 * Flexbox zeroes an overflow-hidden box's automatic minimum size only for that box's own immediate
 * flex parent, so a truncating descendant does not protect the inset from its content's min-content
 * width.
 */
const SidebarInsetMinWidth = 'min-w-0';

/**
 * Renders the main region beside the sidebar.
 *
 * @deprecated
 *   Will soon be replaced with the mechanics of {@link Sidebar} in the components/navigation
 *   directory.
 */
const SidebarInset = ({ className, ...props }: ComponentProps<'main'>) => (
  <main
    className={cn(
      'relative flex w-full flex-1 flex-col bg-background',
      SidebarInsetMinWidth,
      'md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ml-0',
      'md:peer-data-[variant=inset]:rounded-xl md:peer-data-[variant=inset]:shadow-sm',
      'md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-2',
      className,
    )}
    data-slot='sidebar-inset'
    {...props}
  />
);

const SidebarInput = ({ className, ...props }: ComponentProps<typeof Input>) => (
  <Input
    className={cn('h-8 w-full bg-background shadow-none', className)}
    data-sidebar='input'
    data-slot='sidebar-input'
    {...props}
  />
);

const SidebarHeader = ({ className, ...props }: ComponentProps<'div'>) => (
  <div
    className={cn('flex flex-col gap-2 p-2', className)}
    data-sidebar='header'
    data-slot='sidebar-header'
    {...props}
  />
);

/**
 * Renders the footer region of the sidebar.
 *
 * @deprecated
 *   Will soon be replaced with the mechanics of {@link Sidebar} in the components/navigation
 *   directory.
 */
const SidebarFooter = ({ className, ...props }: ComponentProps<'div'>) => (
  <div
    className={cn('flex flex-col gap-2 p-2', className)}
    data-sidebar='footer'
    data-slot='sidebar-footer'
    {...props}
  />
);

/**
 * Renders the divider between sidebar sections.
 *
 * @deprecated
 *   Use {@link Sidebar} from `components/navigation` instead.
 */
const SidebarSeparator = ({ className, ...props }: ComponentProps<typeof Separator>) => (
  <Separator
    className={cn(
      /* Plain `w-auto` loses to the base Separator's `data-[orientation=horizontal]:w-full` (a
         different tailwind-merge group), leaving width:100% plus mx-2: a 16px horizontal overflow
         that puts a scrollbar on SidebarContent. */
      'mx-2 w-auto bg-sidebar-border data-[orientation=horizontal]:w-auto',
      className,
    )}
    data-sidebar='separator'
    data-slot='sidebar-separator'
    {...props}
  />
);

const SidebarContent = ({ className, ...props }: ComponentProps<'div'>) => (
  <div
    className={cn(
      'flex min-h-0 flex-1 flex-col gap-2 overflow-auto',
      'group-data-[collapsible=icon]:overflow-hidden',
      className,
    )}
    data-sidebar='content'
    data-slot='sidebar-content'
    {...props}
  />
);

const SidebarGroup = ({ className, ...props }: ComponentProps<'div'>) => (
  <div
    className={cn('relative flex w-full min-w-0 flex-col p-2', className)}
    data-sidebar='group'
    data-slot='sidebar-group'
    {...props}
  />
);

const SidebarGroupLabel = ({
  asChild = false,
  className,
  ...props
}: ComponentProps<'div'> & { readonly asChild?: boolean }) => {
  const Comp = asChild ? Slot.Root : 'div';
  return (
    <Comp
      className={cn(
        'flex h-8 shrink-0 items-center rounded-md px-2 text-xs font-medium',
        'text-sidebar-foreground/70 ring-sidebar-ring transition-[margin,opacity] duration-200',
        'ease-linear',
        'outline-hidden focus-visible:ring-2',
        '[&>svg]:size-4 [&>svg]:shrink-0',
        'group-data-[collapsible=icon]:-mt-8 group-data-[collapsible=icon]:opacity-0',
        className,
      )}
      data-sidebar='group-label'
      data-slot='sidebar-group-label'
      {...props}
    />
  );
};

const SidebarGroupAction = ({
  asChild = false,
  className,
  ...props
}: ComponentProps<'button'> & { readonly asChild?: boolean }) => {
  const Comp = asChild ? Slot.Root : 'button';
  return (
    <Comp
      className={cn(
        'absolute top-3.5 right-3 flex aspect-square w-5 items-center justify-center rounded-md',
        'p-0 text-sidebar-foreground ring-sidebar-ring transition-transform',
        'outline-hidden hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
        'focus-visible:ring-2',
        '[&>svg]:size-4 [&>svg]:shrink-0',
        // Increases the hit area of the button on mobile.
        'after:absolute after:-inset-2 md:after:hidden',
        'group-data-[collapsible=icon]:hidden',
        className,
      )}
      data-sidebar='group-action'
      data-slot='sidebar-group-action'
      {...props}
    />
  );
};

/**
 * Renders the content region of a sidebar group.
 *
 * @deprecated
 *   Will soon be replaced with the mechanics of {@link Sidebar} in the components/navigation
 *   directory.
 */
const SidebarGroupContent = ({ className, ...props }: ComponentProps<'div'>) => (
  <div
    className={cn('w-full text-sm', className)}
    data-sidebar='group-content'
    data-slot='sidebar-group-content'
    {...props}
  />
);

const SidebarMenu = ({ className, ...props }: ComponentProps<'ul'>) => (
  <ul
    className={cn('flex w-full min-w-0 flex-col gap-1', className)}
    data-sidebar='menu'
    data-slot='sidebar-menu'
    {...props}
  />
);

const SidebarMenuItem = ({ className, ...props }: ComponentProps<'li'>) => (
  <li
    className={cn('group/menu-item relative', className)}
    data-sidebar='menu-item'
    data-slot='sidebar-menu-item'
    {...props}
  />
);

/**
 * Defines the size and variant classes of a sidebar menu button.
 *
 * @deprecated
 *   Will soon be replaced with the mechanics of {@link Sidebar} in the components/navigation
 *   directory.
 */
const sidebarMenuButtonVariants = cva(
  [
    'peer/menu-button flex w-full items-center gap-2 overflow-hidden rounded-md p-2 text-left',
    'text-sm ring-sidebar-ring transition-[width,height,padding]',
    'group-has-data-[sidebar=menu-action]/menu-item:pr-8',
    'outline-hidden hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
    'focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground',
    'disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none',
    'aria-disabled:opacity-50',
    'group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-2!',
    'data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium',
    'data-[active=true]:text-sidebar-accent-foreground data-[state=open]:hover:bg-sidebar-accent',
    'data-[state=open]:hover:text-sidebar-accent-foreground [&>span:last-child]:truncate',
    '[&>svg]:size-4 [&>svg]:shrink-0',
  ],
  {
    defaultVariants: {
      size: 'default',
      variant: 'default',
    },
    variants: {
      size: {
        default: 'h-8 text-sm',
        lg: 'h-12 text-sm group-data-[collapsible=icon]:p-0!',
        sm: 'h-7 text-xs',
      },
      variant: {
        default: 'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
        outline: [
          'bg-background shadow-[0_0_0_1px_var(--sidebar-border)]',
          'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
          'hover:shadow-[0_0_0_1px_var(--sidebar-accent)]',
        ],
      },
    },
  },
);

/**
 * Renders the button of a sidebar menu item.
 *
 * @deprecated
 *   Will soon be replaced with the mechanics of {@link Sidebar} in the components/navigation
 *   directory.
 */
const SidebarMenuButton = ({
  asChild = false,
  className,
  isActive = false,
  size = 'default',
  tooltip,
  variant = 'default',
  ...props
}: ComponentProps<'button'> &
  VariantProps<typeof sidebarMenuButtonVariants> & {
    readonly asChild?: boolean;
    readonly isActive?: boolean;
    readonly tooltip?: ComponentProps<typeof TooltipContent> | string;
  }) => {
  const Comp = asChild ? Slot.Root : 'button';
  const { isMobile, state } = useSidebar();

  const button = (
    <Comp
      className={cn(sidebarMenuButtonVariants({ size, variant }), className)}
      data-active={isActive}
      data-sidebar='menu-button'
      data-size={size}
      data-slot='sidebar-menu-button'
      {...props}
    />
  );

  if (!tooltip) {
    return button;
  }

  if (typeof tooltip === 'string') {
    tooltip = {
      children: tooltip,
    };
  }
  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent
        align='center'
        hidden={state !== 'collapsed' || isMobile}
        side='right'
        {...tooltip}
      />
    </Tooltip>
  );
};

const SidebarMenuAction = ({
  asChild = false,
  className,
  showOnHover = false,
  ...props
}: ComponentProps<'button'> & {
  readonly asChild?: boolean;
  readonly showOnHover?: boolean;
}) => {
  const Comp = asChild ? Slot.Root : 'button';
  return (
    <Comp
      className={cn(
        'absolute top-1.5 right-1 flex aspect-square w-5 items-center justify-center rounded-md',
        'p-0 text-sidebar-foreground ring-sidebar-ring transition-transform',
        'outline-hidden peer-hover/menu-button:text-sidebar-accent-foreground',
        'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2',
        '[&>svg]:size-4 [&>svg]:shrink-0',
        // Increases the hit area of the button on mobile.
        'after:absolute after:-inset-2 md:after:hidden',
        'peer-data-[size=sm]/menu-button:top-1',
        'peer-data-[size=default]/menu-button:top-1.5',
        'peer-data-[size=lg]/menu-button:top-2.5',
        'group-data-[collapsible=icon]:hidden',
        showOnHover && [
          'group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100',
          'peer-data-[active=true]/menu-button:text-sidebar-accent-foreground',
          'data-[state=open]:opacity-100 md:opacity-0',
        ],
        className,
      )}
      data-sidebar='menu-action'
      data-slot='sidebar-menu-action'
      {...props}
    />
  );
};

const SidebarMenuBadge = ({ className, ...props }: ComponentProps<'div'>) => (
  <div
    className={cn(
      'pointer-events-none absolute right-1 flex h-5 min-w-5 items-center justify-center',
      'rounded-md px-1 text-xs font-medium text-sidebar-foreground tabular-nums select-none',
      'peer-hover/menu-button:text-sidebar-accent-foreground',
      'peer-data-[active=true]/menu-button:text-sidebar-accent-foreground',
      'peer-data-[size=sm]/menu-button:top-1',
      'peer-data-[size=default]/menu-button:top-1.5',
      'peer-data-[size=lg]/menu-button:top-2.5',
      'group-data-[collapsible=icon]:hidden',
      className,
    )}
    data-sidebar='menu-badge'
    data-slot='sidebar-menu-badge'
    {...props}
  />
);

const SidebarMenuSkeleton = ({
  className,
  showIcon = false,
  ...props
}: ComponentProps<'div'> & {
  readonly showIcon?: boolean;
}) => {
  const id = useId();
  const width = `${50 + ([...id].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 40)}%`;
  return (
    <div
      className={cn('flex h-8 items-center gap-2 rounded-md px-2', className)}
      data-sidebar='menu-skeleton'
      data-slot='sidebar-menu-skeleton'
      {...props}
    >
      {showIcon ? (
        <Skeleton className='size-4 rounded-md' data-sidebar='menu-skeleton-icon' />
      ) : null}
      <Skeleton
        className='h-4 max-w-(--skeleton-width) flex-1'
        data-sidebar='menu-skeleton-text'
        style={
          {
            '--skeleton-width': width,
          } as CSSProperties
        }
      />
    </div>
  );
};

const SidebarMenuSub = ({ className, ...props }: ComponentProps<'ul'>) => (
  <ul
    className={cn(
      'mx-3.5 flex min-w-0 translate-x-px flex-col gap-1 border-l border-sidebar-border px-2.5',
      'py-0.5',
      'group-data-[collapsible=icon]:hidden',
      className,
    )}
    data-sidebar='menu-sub'
    data-slot='sidebar-menu-sub'
    {...props}
  />
);

const SidebarMenuSubItem = ({ className, ...props }: ComponentProps<'li'>) => (
  <li
    className={cn('group/menu-sub-item relative', className)}
    data-sidebar='menu-sub-item'
    data-slot='sidebar-menu-sub-item'
    {...props}
  />
);

const SidebarMenuSubButton = ({
  asChild = false,
  className,
  isActive = false,
  size = 'md',
  ...props
}: ComponentProps<'a'> & {
  readonly asChild?: boolean;
  readonly isActive?: boolean;
  readonly size?: 'md' | 'sm';
}) => {
  const Comp = asChild ? Slot.Root : 'a';
  return (
    <Comp
      className={cn(
        'flex h-7 min-w-0 -translate-x-px items-center gap-2 overflow-hidden rounded-md px-2',
        'text-sidebar-foreground ring-sidebar-ring',
        'outline-hidden hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
        'focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground',
        'disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none',
        'aria-disabled:opacity-50',
        '[&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0',
        '[&>svg]:text-sidebar-accent-foreground',
        'data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground',
        size === 'sm' && 'text-xs',
        size === 'md' && 'text-sm',
        'group-data-[collapsible=icon]:hidden',
        className,
      )}
      data-active={isActive}
      data-sidebar='menu-sub-button'
      data-size={size}
      data-slot='sidebar-menu-sub-button'
      {...props}
    />
  );
};

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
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
};
