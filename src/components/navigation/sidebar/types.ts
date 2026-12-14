import type { ComponentProps, MouseEvent, ReactElement, ReactNode } from 'react';

import type { IconSource } from '../../../lib/icons';
import type { RenderableReactNode } from '../../../types/react';
import type { TooltipContent } from '../../floating';

/**
 * Defines the parts of an item's content a form can name: the icon, the label, and the description.
 */
export const SidebarItemPart = Object.freeze({
  Description: 'description',
  Icon: 'icon',
  Label: 'label',
} as const);

export type SidebarItemPart = (typeof SidebarItemPart)[keyof typeof SidebarItemPart];

/**
 * Defines the axes an item with more than one part can stack those parts on: side by side, or one
 * atop the other.
 */
export const SidebarItemOrientation = Object.freeze({
  Horizontal: 'horizontal',
  Vertical: 'vertical',
} as const);

export type SidebarItemOrientation =
  (typeof SidebarItemOrientation)[keyof typeof SidebarItemOrientation];

/**
 * Defines the form a {@link Sidebar} renders its {@link SidebarItem}s in.
 *
 * This includes:
 *
 * 1. The parts of each item's content that appear (icon, label, description).
 * 2. The axis they stack on when more than one part is present (horizontal or vertical).
 * 3. Whether a tooltip is displayed for the item (applicable to icon-only forms).
 */
export type SidebarItemForm =
  | {
      readonly orientation: typeof SidebarItemOrientation.Horizontal;
      readonly parts:
        | readonly [
            typeof SidebarItemPart.Icon,
            typeof SidebarItemPart.Label,
            typeof SidebarItemPart.Description,
          ]
        | readonly [typeof SidebarItemPart.Icon, typeof SidebarItemPart.Label]
        | readonly [typeof SidebarItemPart.Label, typeof SidebarItemPart.Description]
        | readonly [typeof SidebarItemPart.Label];
      readonly tooltip?: never;
    }
  | {
      readonly orientation: typeof SidebarItemOrientation.Vertical;
      readonly parts: readonly [typeof SidebarItemPart.Icon, typeof SidebarItemPart.Label];
      readonly tooltip?: never;
    }
  | {
      readonly orientation?: never;
      readonly parts: readonly [typeof SidebarItemPart.Icon];
      /**
       * Whether the icon-only form shows a tooltip naming the item.
       *
       * @default true
       */
      readonly tooltip?: boolean;
    };

/**
 * Defines the named forms a rail reaches for, so the common cases stay one identifier at the call
 * site while a bespoke rail may still pass a {@link SidebarItemForm} literal.
 */
export const SidebarItemForms = Object.freeze({
  Expanded: {
    orientation: SidebarItemOrientation.Horizontal,
    parts: [SidebarItemPart.Icon, SidebarItemPart.Label, SidebarItemPart.Description],
  },
  Slim: { parts: [SidebarItemPart.Icon] },
} as const satisfies Record<string, SidebarItemForm>);

/**
 * Defines the visual treatment a rail gives every one of its items.
 */
export enum SidebarItemVariant {
  Menu = 'menu',
  Navigation = 'navigation',
}

export const sidebarItemFormHasPart = (form: SidebarItemForm, part: SidebarItemPart): boolean => {
  const parts: readonly SidebarItemPart[] = form.parts;
  return parts.includes(part);
};

/**
 * Defines the width a rail may be given, as a number of pixels or a pixel string.
 *
 * The rail is the one place its width is stated: items size themselves from the container alone, so
 * changing the width is one prop rather than an edit to every item.
 */
export type SidebarWidth = `${number}px` | number;

export const resolveSidebarWidth = (width: SidebarWidth): `${number}px` =>
  typeof width === 'number' ? `${width}px` : width;

/**
 * Defines the edge an item's tooltip opens from, for the forms that carry one.
 *
 * Derived from the tooltip's own `side` rather than restated, so the rail admits exactly what it
 * forwards and gains a member the moment the tooltip does. The value `undefined` is excluded
 * because the rail always resolves a value before the tooltip sees it.
 */
export type SidebarTooltipSide = NonNullable<ComponentProps<typeof TooltipContent>['side']>;

/**
 * Defines the ways a sidebar item's icon may be given.
 *
 * The name is what the sidebar module publishes; {@link IconSource} is the one declaration every
 * icon slot in the package reads, so a sidebar item's icon and a tab's icon admit exactly the same
 * values and a registry feeds either without a conversion.
 */
export type SidebarIconSource = IconSource;

/**
 * Defines the callback invoked with the selected item's value when a {@link SidebarItem} is
 * selected, and with the click that selected it where a click did.
 *
 * A press does not focus a button in Safari, or in Firefox on macOS, so `document.activeElement`
 * names the item only where the event's `currentTarget` does not.
 */
export type SidebarSelectHandler<V extends string = string> = (
  value: V,
  event?: MouseEvent<HTMLElement>,
) => void;

export interface SidebarItemBodyProps {
  /**
   * The line rendered beneath the label, and beneath it again inside the icon-only form's tooltip.
   * An item that declares none shows only its label.
   */
  readonly description?: ReactNode;
  /**
   * The content rendered inside the item's icon box, which is the whole of the item in the
   * icon-only form.
   */
  readonly icon: SidebarIconSource;
  /**
   * The item's name, typed as {@link RenderableReactNode} rather than a bare `ReactNode` because
   * the label is the item's accessible name, and a node that renders nothing would leave an unnamed
   * control on the rail.
   */
  readonly label: RenderableReactNode;
}

/**
 * Defines what a sidebar item shows and whether it accepts activation.
 */
interface SidebarItemContent<V extends string> extends SidebarItemBodyProps {
  /**
   * Whether the item's action is in flight, which swaps its icon for a spinner, marks it busy and
   * ignores activation until it clears.
   */
  readonly isLoading?: boolean;
  /**
   * The item's identifier on its rail, which a selection reports back to the consumer.
   */
  readonly value: V;
}

/**
 * Defines the shape that a {@link SidebarItem} component may take, depending on the navigation
 * context in which it is being used (e.g. a navigable link, a button that triggers a callback, or a
 * custom element that must be used to handle navigation for the item in the consumer).
 *
 * In cases where a {@link SidebarItem} is being used to represent a navigable link in a consumer
 * application, and that application is using 'react-router' or another routing library/framework
 * that exposes a custom Link component, the consumer should supply that custom Link component to
 * the {@link SidebarItem} through the 'render' prop.
 */
type SidebarItemTarget<V extends string> =
  | {
      readonly href: string;
      readonly menu?: never;
      readonly onSelect?: SidebarSelectHandler<V>;
      readonly render?: never;
    }
  | {
      readonly href?: never;
      /**
       * The `DropdownMenuContent` the item opens, which makes the item that menu's trigger. It
       * reads as current while the rail's active value is its own, and opening it never moves
       * that value.
       */
      readonly menu: ReactElement;
      readonly onSelect?: never;
      readonly render?: never;
    }
  | {
      readonly href?: never;
      readonly menu?: never;
      readonly onSelect: SidebarSelectHandler<V>;
      readonly render?: never;
    }
  | {
      readonly href?: never;
      readonly menu?: never;
      readonly onSelect?: SidebarSelectHandler<V>;
      readonly render: ReactElement;
    };

/**
 * Defines one sidebar item as data, for a rail that declares its items through its `items` prop
 * rather than through {@link SidebarItem} children.
 *
 * A list of these is where a rail's value type comes from: declared over an enum, every handler the
 * rail exposes reports that enum's members rather than a widened string.
 */
export type SidebarItemDefinition<V extends string = string> = SidebarItemContent<V> &
  SidebarItemTarget<V>;

/**
 * Defines a rail's items, as a list that cannot be empty.
 *
 * The first item is what a rail falls back to when the consumer names no default, so an empty list
 * leaves the rail with no answer to give. Refusing it at the type is what keeps the fallback typed
 * as the rail's own value rather than an empty string no item carries.
 */
export type SidebarItemDefinitions<V extends string = string> = readonly [
  SidebarItemDefinition<V>,
  ...SidebarItemDefinition<V>[],
];
