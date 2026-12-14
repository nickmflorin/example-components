import * as React from 'react';

import { cva } from 'class-variance-authority';
import { Tabs as TabsPrimitive } from 'radix-ui';

import type { VariantProps } from 'class-variance-authority';

import { cn } from '../lib';
import { FocusOutline } from '../style/focus';

/**
 * Renders the Radix tabs root, as vendored from shadcn.
 *
 * The rail at `example-components/components/navigation/tabs` supersedes this component, and this repository
 * owns that rail outright rather than vendoring it. What the applications need of a tab (a
 * link-shaped tab that navigates, an activation that holds optimistically until a URL-derived value
 * catches up, an indicator whose slide is bounded by how far it travels, and keyboard focus that
 * moves without selecting) cannot be expressed through this component's props, so each one lands in
 * this file as a local fork of upstream that the next `shadcn` pull silently overwrites.
 *
 * Owning the component instead leaves one definition of how a tab behaves, one place to change it,
 * and a surface shaped around the applications rather than around the primitive underneath.
 *
 * @deprecated Use `Tabs` from `example-components/components/navigation/tabs`.
 */
const Tabs = ({
  className,
  orientation = 'horizontal',
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) => (
  <TabsPrimitive.Root
    className={cn('group/tabs flex gap-2 data-[orientation=horizontal]:flex-col', className)}
    data-orientation={orientation}
    data-slot='tabs'
    orientation={orientation}
    {...props}
  />
);

/**
 * Defines the class lists the vendored {@link TabsList} selects between.
 *
 * The class lists retire with the component they style, for the reasons on {@link Tabs}.
 *
 * @deprecated Use `Tabs` from `example-components/components/navigation/tabs`, which carries its own styling.
 */
const tabsListVariants = cva(
  [
    'group/tabs-list inline-flex w-fit items-center justify-center rounded-lg p-[3px]',
    'text-muted-foreground',
    'group-data-[orientation=horizontal]/tabs:h-9 group-data-[orientation=vertical]/tabs:h-fit',
    'group-data-[orientation=vertical]/tabs:flex-col data-[variant=line]:rounded-none',
  ],
  {
    defaultVariants: {
      variant: 'default',
    },
    variants: {
      variant: {
        default: 'bg-muted',
        line: 'gap-1 bg-transparent',
      },
    },
  },
);

/**
 * Renders the rail the vendored {@link TabsTrigger} elements sit in.
 *
 * The navigation `Tabs` at `example-components/components/navigation/tabs` supersedes this component, and is
 * the rail itself rather than a separate element inside one, for the reasons on {@link Tabs}.
 *
 * @deprecated Use `Tabs` from `example-components/components/navigation/tabs`.
 */
const TabsList = ({
  className,
  variant = 'default',
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> & VariantProps<typeof tabsListVariants>) => (
  <TabsPrimitive.List
    className={cn(tabsListVariants({ variant }), className)}
    data-slot='tabs-list'
    data-variant={variant}
    {...props}
  />
);

/**
 * Renders one tab inside the vendored {@link TabsList}.
 *
 * The navigation `Tab` at `example-components/components/navigation/tabs` supersedes this component, and
 * renders as an anchor, a button, or the element a consumer hands it, for the reasons on
 * {@link Tabs}.
 *
 * @deprecated Use `Tab` from `example-components/components/navigation/tabs`.
 */
const TabsTrigger = ({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) => (
  <TabsPrimitive.Trigger
    className={cn(
      'relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5',
      'rounded-md border border-transparent px-2 py-1 text-sm font-medium whitespace-nowrap',
      'text-foreground/60 transition-all',
      'group-data-[orientation=vertical]/tabs:w-full',
      'group-data-[orientation=vertical]/tabs:justify-start',
      'hover:text-foreground',
      'outline-offset-[-1px]',
      FocusOutline,
      'disabled:pointer-events-none disabled:opacity-50',
      'group-data-[variant=default]/tabs-list:data-[state=active]:shadow-sm',
      'group-data-[variant=line]/tabs-list:data-[state=active]:shadow-none',
      'dark:text-muted-foreground dark:hover:text-foreground',
      "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      'group-data-[variant=line]/tabs-list:bg-transparent',
      'group-data-[variant=line]/tabs-list:data-[state=active]:bg-transparent',
      'dark:group-data-[variant=line]/tabs-list:data-[state=active]:border-transparent',
      'dark:group-data-[variant=line]/tabs-list:data-[state=active]:bg-transparent',
      'data-[state=active]:bg-background data-[state=active]:text-foreground',
      'dark:data-[state=active]:border-input dark:data-[state=active]:bg-input/30',
      'dark:data-[state=active]:text-foreground',
      'after:absolute after:bg-foreground after:opacity-0 after:transition-opacity',
      'group-data-[orientation=horizontal]/tabs:after:inset-x-0',
      'group-data-[orientation=horizontal]/tabs:after:bottom-[-5px]',
      'group-data-[orientation=horizontal]/tabs:after:h-0.5',
      'group-data-[orientation=vertical]/tabs:after:inset-y-0',
      'group-data-[orientation=vertical]/tabs:after:-right-1',
      'group-data-[orientation=vertical]/tabs:after:w-0.5',
      'group-data-[variant=line]/tabs-list:data-[state=active]:after:opacity-100',
      className,
    )}
    data-slot='tabs-trigger'
    {...props}
  />
);

/**
 * Renders the panel belonging to the active vendored {@link TabsTrigger}.
 *
 * The panel retires with the rail it belongs to, for the reasons on {@link Tabs}. The component has
 * no direct replacement: `example-components/components/navigation/tabs` is the rail alone, and what a tab
 * reveals is a route segment or a section the consumer renders beside it, per the tabs-are-routes
 * convention in the layout guide.
 *
 * @deprecated
 *   Render the revealed content as a route segment or a section beside the rail from
 *   `example-components/components/navigation/tabs`.
 */
const TabsContent = ({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) => (
  <TabsPrimitive.Content
    className={cn('flex-1 outline-none', className)}
    data-slot='tabs-content'
    {...props}
  />
);

export { Tabs, TabsContent, TabsList, tabsListVariants, TabsTrigger };
