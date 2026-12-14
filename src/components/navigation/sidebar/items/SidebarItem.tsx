import type {
  ComponentProps,
  FC,
  HTMLAttributes,
  MouseEvent,
  ReactElement,
  ReactNode,
} from 'react';
import { cloneElement } from 'react';

import { useRender } from '@base-ui/react/use-render';
import { LoaderCircle } from 'lucide-react';

import type { SidebarContextValue } from '../context/sidebar';
import type { SidebarItemBodyProps, SidebarItemDefinition, SidebarItemForm } from '../types';

import { cn, nodeHasRenderableContent } from '../../../../lib';
import {
  MenuItemClasses,
  MenuItemHighlight,
  MenuItemHighlightClasses,
} from '../../../../style/menu-item';
import { Icon } from '../../../icons/Icon';
import { DropdownMenu, DropdownMenuTrigger } from '../../../menus';
import { SidebarArrangement } from '../context/sidebar';
import { useSidebar } from '../hooks/use-sidebar';
import {
  sidebarItemFormHasPart,
  SidebarItemOrientation,
  SidebarItemPart,
  SidebarItemVariant,
} from '../types';

import { SidebarItemBody } from './SidebarItemBody';
import { SidebarItemTooltip } from './SidebarItemTooltip';
import { SidebarMenuItemBody } from './SidebarMenuItemBody';

const SpinnerIcon: FC<Pick<ComponentProps<'svg'>, 'className'>> = ({ className }) => (
  <Icon className={cn(className, 'animate-spin')} icon={LoaderCircle} />
);

interface SidebarItemElementAttributesParameters {
  readonly href: string | undefined;
  readonly isActive: boolean;
  readonly isNavigation: boolean;
  readonly render: ReactElement | undefined;
}

/**
 * Builds the attributes whose presence depends on what an item renders as: a link given an `href`,
 * a consumer's own element, or the button an item falls back to.
 *
 * Each is absent rather than present holding undefined, because these are merged onto the supplied
 * element and a component that derives its own would have the value it just computed spread back
 * off, as happens to a router link given a destination rather than an href, or React Router's
 * `NavLink`, which sets `aria-current` for itself.
 *
 * The `aria-current` attribute belongs to the navigating rail alone. Assistive technology reads it
 * inside a `nav` landmark for which page the reader is on, and it is meaningless on a rail whose
 * items act in place without leaving the document.
 */
const sidebarItemElementAttributes = ({
  href,
  isActive,
  isNavigation,
  render,
}: SidebarItemElementAttributesParameters) => ({
  ...(href === undefined ? {} : { href }),
  ...(isActive && isNavigation ? { 'aria-current': 'page' as const } : {}),
  ...(href === undefined && render === undefined ? { type: 'button' as const } : {}),
});

/**
 * Re-parents the element a consumer supplied, so that the item's own content becomes its children.
 *
 * The supplied element's children take precedence over the ones merged onto it, so a link written
 * as `<Link to='/library'>Library</Link>` would otherwise render without the item's icon and label.
 */
const withSidebarItemContent = (element: ReactElement, content: ReactNode): ReactElement =>
  cloneElement(element, undefined, content);

interface SidebarItemIsDestinationParameters {
  readonly href: string | undefined;
  readonly isNavigation: boolean;
  readonly render: ReactElement | undefined;
}

/**
 * Returns whether an item participates in the rail's active state.
 *
 * An item that acts in place (a dialog trigger, a sign-out action) is not a place the reader can
 * be, so activating it must not move the highlight off the current destination: the optimistic pick
 * it would otherwise record is never displaced, because the action changes no URL for the
 * controlled value to catch up with.
 */
const sidebarItemIsDestination = ({
  href,
  isNavigation,
  render,
}: SidebarItemIsDestinationParameters): boolean =>
  !isNavigation || href !== undefined || render !== undefined;

const railItemLayoutClasses = (
  form: SidebarItemForm,
  hasDescription: boolean,
  className: string,
): string => {
  switch (form.orientation) {
    case SidebarItemOrientation.Horizontal:
      return cn(
        'px-0.5 py-2 @min-sidebar/sidebar:px-1 @min-sidebar-wide/sidebar:px-1.5',
        className,
        {
          'items-start': hasDescription,
        },
      );
    case SidebarItemOrientation.Vertical:
      return cn(
        'px-1 py-2 @min-sidebar/sidebar:px-1.5 @min-sidebar-wide/sidebar:px-2',
        className,
        'flex-col justify-center',
      );
    case undefined:
      return cn('p-0', className, 'aspect-square w-full h-auto justify-center');
  }
};

interface ArrangementClassesOptions {
  readonly className: string;
  readonly hasDescription: boolean;
}

const menuRailItemLayoutClasses = (form: SidebarItemForm): string => {
  switch (form.orientation) {
    case SidebarItemOrientation.Horizontal:
      return '';
    case SidebarItemOrientation.Vertical:
      return 'flex-col justify-center';
    case undefined:
      return 'aspect-square w-full justify-center p-0';
  }
};

const menuRailItemClasses = (
  form: SidebarItemForm,
  { className }: ArrangementClassesOptions,
): string =>
  cn(
    MenuItemClasses,
    MenuItemHighlightClasses[MenuItemHighlight.Hover],
    'cursor-pointer aria-disabled:opacity-50',
    menuRailItemLayoutClasses(form),
    className,
  );

const navigationRailItemClasses = (
  form: SidebarItemForm,
  { className, hasDescription }: ArrangementClassesOptions,
): string =>
  cn(
    'gap-1.5 rounded-md border border-transparent',
    'data-[state=inactive]:hover:bg-surface-floating-hover',
    'data-[state=inactive]:active:bg-sidebar-pressed',
    'active:translate-y-[0.5px]',
    'data-[state=active]:bg-primary',
    'data-[state=active]:shadow-[0_0_12px_var(--color-sidebar-active-glow)]',
    'data-[state=active]:text-sidebar-active-foreground',
    railItemLayoutClasses(form, hasDescription, className),
  );

const RailItemVariantClasses: Record<
  `${SidebarItemVariant}`,
  (form: SidebarItemForm, options: ArrangementClassesOptions) => string
> = {
  [SidebarItemVariant.Menu]: menuRailItemClasses,
  [SidebarItemVariant.Navigation]: navigationRailItemClasses,
};

const ItemBodies: Record<`${SidebarItemVariant}`, FC<SidebarItemBodyProps>> = {
  [SidebarItemVariant.Menu]: SidebarMenuItemBody,
  [SidebarItemVariant.Navigation]: SidebarItemBody,
};

/**
 * Returns the surface an item takes in the arrangement rendering it.
 *
 * The drawer and the navigation rail are stated separately rather than adjusted from one: a
 * navigation rail sits on the shell, where its glow is drawn to read against the shell's border and
 * a half-pixel shift reads as the row giving, and a drawer has neither that border nor a row small
 * enough for the shift to be about the row.
 *
 * Only a navigation rail's items tighten as it narrows, because a rail is whatever width a consumer
 * declared and sits beside content competing for the same room. A drawer's width barely varies and
 * its rows are already as tight as a thumb allows, so a scale there would move between values that
 * are all the same value.
 *
 * The drawer and the navigation rail top-align only an item that actually renders a description.
 * The alignment exists so a two-line item's icon sits beside its label rather than beside the gap
 * between the two lines, and an item of one line has no such gap, so top-aligning it strands
 * its content against the ceiling of a row whose height is the touch target's rather than the
 * content's.
 *
 * Both also set a gap narrower than the space it produces. An item's glyph is centred in a box a
 * step larger than itself, so what the reader sees between the icon and the label is this gap plus
 * that box's own slack, and a value tuned by eye against the glyph lands wide against the box.
 *
 * A drawer row's floor is the touch target rather than its content, and a row of one line needs
 * less of it, though not arbitrarily less: 44px is the size Apple's guidance and WCAG's AAA
 * target-size criterion both name, and 40px is as far below it as a thumb tolerates. A consumer
 * wanting tighter than that states it through `itemClassName`, which merges after these and wins.
 */
const arrangementClasses = (
  sidebar: SidebarContextValue,
  { className, hasDescription }: ArrangementClassesOptions,
): string => {
  switch (sidebar.type) {
    case SidebarArrangement.Drawer:
      return cn(
        'gap-2 rounded-lg px-2 py-1.5',
        { 'min-h-10': !hasDescription, 'min-h-11': hasDescription },
        'data-[state=inactive]:hover:bg-surface-floating-hover',
        'data-[state=inactive]:active:bg-sidebar-pressed',
        'data-[state=active]:bg-primary',
        'data-[state=active]:text-sidebar-active-foreground',
        className,
        { 'items-start': hasDescription },
      );
    case SidebarArrangement.Rail:
      return RailItemVariantClasses[sidebar.itemVariant](sidebar.form, {
        className,
        hasDescription,
      });
  }
};

export type SidebarItemProps<V extends string = string> = Omit<
  HTMLAttributes<HTMLElement>,
  'children' | 'onSelect'
> &
  SidebarItemDefinition<V>;

export const SidebarItem = <V extends string>({
  className,
  description,
  href,
  icon,
  isLoading = false,
  label,
  menu,
  onClick,
  onSelect,
  render,
  value,
  ...props
}: SidebarItemProps<V>): ReactElement => {
  const sidebar = useSidebar();
  const isDestination =
    menu === undefined &&
    sidebarItemIsDestination({ href, isNavigation: sidebar.isNavigation, render });
  const isActive = (isDestination || menu !== undefined) && sidebar.activeValue === value;
  /* A rail whose form has the description part still holds items that omit it, and those must not
     be laid out as though the second line were there. */
  const hasDescription =
    sidebarItemFormHasPart(sidebar.form, SidebarItemPart.Description) &&
    nodeHasRenderableContent(description);

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    if (isLoading) {
      event.preventDefault();
      return;
    }
    if (isDestination) {
      sidebar.select(value);
    }
    onSelect?.(value, event);
    onClick?.(event);
  };

  const ItemBody = ItemBodies[sidebar.itemVariant];
  const content = (
    <ItemBody description={description} icon={isLoading ? SpinnerIcon : icon} label={label} />
  );

  const element = useRender({
    defaultTagName: href === undefined ? 'button' : 'a',
    props: {
      ...props,
      ...(isLoading ? { 'aria-busy': true, 'aria-disabled': true } : {}),
      ...sidebarItemElementAttributes({
        href,
        isActive,
        isNavigation: sidebar.isNavigation,
        render,
      }),
      children: content,
      className: cn(
        'group relative flex w-full shrink-0 cursor-pointer items-center',
        'text-left text-foreground outline-none',
        'transition-[background-color,box-shadow,transform] duration-100',
        'focus-visible:ring-2 focus-visible:ring-primary/60',
        arrangementClasses(sidebar, {
          className: cn(sidebar.itemClassName, className),
          hasDescription,
        }),
      ),
      'data-slot': 'sidebar-item',
      'data-state': isActive ? 'active' : 'inactive',
      'data-value': value,
      onClick: handleClick,
    },
    render: render === undefined ? undefined : withSidebarItemContent(render, content),
  });
  const item = (
    <SidebarItemTooltip description={description} label={label}>
      {menu === undefined ? element : <DropdownMenuTrigger asChild>{element}</DropdownMenuTrigger>}
    </SidebarItemTooltip>
  );
  return menu === undefined ? (
    item
  ) : (
    <DropdownMenu>
      {item}
      {menu}
    </DropdownMenu>
  );
};
