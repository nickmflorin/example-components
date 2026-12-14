import type { ComponentProps } from 'react';

import { Drawer as DrawerPrimitive } from 'vaul';

import { cn } from '../lib';

const Drawer = (props: ComponentProps<typeof DrawerPrimitive.Root>) => (
  <DrawerPrimitive.Root {...props} data-slot='drawer' />
);

const DrawerTrigger = (props: ComponentProps<typeof DrawerPrimitive.Trigger>) => (
  <DrawerPrimitive.Trigger {...props} data-slot='drawer-trigger' />
);

const DrawerPortal = (props: ComponentProps<typeof DrawerPrimitive.Portal>) => (
  <DrawerPrimitive.Portal {...props} data-slot='drawer-portal' />
);

const DrawerClose = (props: ComponentProps<typeof DrawerPrimitive.Close>) => (
  <DrawerPrimitive.Close {...props} data-slot='drawer-close' />
);

const DrawerOverlay = ({ className, ...props }: ComponentProps<typeof DrawerPrimitive.Overlay>) => (
  <DrawerPrimitive.Overlay
    {...props}
    className={cn(
      'fixed inset-0 z-50 bg-black/50',
      'data-[state=closed]:animate-out data-[state=closed]:fade-out-0',
      'data-[state=open]:animate-in data-[state=open]:fade-in-0',
      className,
    )}
    data-slot='drawer-overlay'
  />
);

const DrawerContent = ({
  children,
  className,
  ...props
}: ComponentProps<typeof DrawerPrimitive.Content>) => (
  <DrawerPortal>
    <DrawerOverlay />
    <DrawerPrimitive.Content
      {...props}
      className={cn(
        'group/drawer-content fixed z-50 flex h-auto flex-col',
        'border-surface-raised-border bg-surface-raised text-foreground',
        'data-[vaul-drawer-direction=top]:inset-x-0',
        'data-[vaul-drawer-direction=top]:top-0',
        'data-[vaul-drawer-direction=top]:mb-24',
        'data-[vaul-drawer-direction=top]:max-h-[80vh]',
        'data-[vaul-drawer-direction=top]:rounded-b-lg',
        'data-[vaul-drawer-direction=top]:border-b',
        'data-[vaul-drawer-direction=bottom]:inset-x-3',
        'data-[vaul-drawer-direction=bottom]:bottom-0',
        'data-[vaul-drawer-direction=bottom]:mt-24',
        'data-[vaul-drawer-direction=bottom]:max-h-[80vh]',
        'data-[vaul-drawer-direction=bottom]:rounded-t-xl',
        'data-[vaul-drawer-direction=bottom]:border',
        'data-[vaul-drawer-direction=right]:inset-y-0',
        'data-[vaul-drawer-direction=right]:right-0',
        'data-[vaul-drawer-direction=right]:w-3/4',
        'data-[vaul-drawer-direction=right]:border-l',
        'data-[vaul-drawer-direction=right]:sm:max-w-sm',
        'data-[vaul-drawer-direction=left]:inset-y-0',
        'data-[vaul-drawer-direction=left]:left-0',
        'data-[vaul-drawer-direction=left]:w-3/4',
        'data-[vaul-drawer-direction=left]:border-r',
        'data-[vaul-drawer-direction=left]:sm:max-w-sm',
        className,
      )}
      data-slot='drawer-content'
    >
      <div
        className={cn(
          'mx-auto mt-2 hidden h-1.5 w-16 shrink-0 rounded-full bg-muted-foreground/40',
          'group-data-[vaul-drawer-direction=bottom]/drawer-content:block',
        )}
      />
      {children}
    </DrawerPrimitive.Content>
  </DrawerPortal>
);

const DrawerHeader = ({ className, ...props }: ComponentProps<'div'>) => (
  <div
    {...props}
    className={cn(
      'flex flex-col gap-0.5 p-4',
      'group-data-[vaul-drawer-direction=bottom]/drawer-content:text-center',
      'group-data-[vaul-drawer-direction=top]/drawer-content:text-center',
      'md:gap-1.5 md:text-left',
      className,
    )}
    data-slot='drawer-header'
  />
);

const DrawerFooter = ({ className, ...props }: ComponentProps<'div'>) => (
  <div
    {...props}
    className={cn('mt-auto flex flex-col gap-2 p-4', className)}
    data-slot='drawer-footer'
  />
);

const DrawerTitle = ({ className, ...props }: ComponentProps<typeof DrawerPrimitive.Title>) => (
  <DrawerPrimitive.Title
    {...props}
    className={cn('font-semibold text-foreground text-[18px]', className)}
    data-slot='drawer-title'
  />
);

const DrawerDescription = ({
  className,
  ...props
}: ComponentProps<typeof DrawerPrimitive.Description>) => (
  <DrawerPrimitive.Description
    {...props}
    className={cn('text-sm text-muted-foreground', className)}
    data-slot='drawer-description'
  />
);

export {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  DrawerPortal,
  DrawerTitle,
  DrawerTrigger,
};
