import type { HTMLAttributes, ReactElement, ReactNode } from 'react';

import type { SidebarInsetFrameProps } from './SidebarInsetFrame';
import type {
  SidebarItemDefinitions,
  SidebarItemForm,
  SidebarItemVariant,
  SidebarSelectHandler,
  SidebarTooltipSide,
} from './types';
import type { FontSize } from '../../../appearance/enums';

import { cn } from '../../../lib';

import { SidebarArrangement } from './context/sidebar';
import { SidebarProvider } from './providers/SidebarProvider';
import { SidebarContent } from './SidebarContent';
import { SidebarInsetFrame } from './SidebarInsetFrame';
import { SidebarItemList } from './SidebarItemList';
import { resolveSidebarWidth, SidebarItemForms } from './types';

interface SidebarOwnProps<V extends string> extends Pick<
  SidebarInsetFrameProps,
  'isInset' | 'width'
> {
  /**
   * The classes merged onto the outermost element the rail renders, which is the inset frame when
   * the rail is inset and the rail itself when it is not.
   *
   * The destination follows the root rather than being fixed, because a caller's classes place the
   * rail: given to the inner element of an inset rail, a `hidden` would empty the frame and leave
   * its width standing as a blank column. The classes are also where the width below which the rail
   * is reached as a drawer arrives from, since the viewport belongs to the app rather than to this
   * module.
   */
  readonly className?: string;
  /**
   * The item that is active before the reader picks one, on a rail whose active value is not
   * controlled.
   *
   * Left off, a data-form rail starts on its first item, and a composed rail starts with no active
   * item, because its children are opaque to it and it has no list to take a first value from.
   */
  readonly defaultValue?: V;
  /**
   * The form the rail renders its items in: which parts of each item's content appear (icon, label,
   * description) and the axis they stack on when more than one does. {@link SidebarItemForms}
   * carries the named presets.
   *
   * @default SidebarItemForms.Expanded
   */
  readonly form?: SidebarItemForm;
  /**
   * Whether the rail is site navigation rather than a set of controls over one view. A navigating
   * rail renders as a `nav` landmark, its active item carries `aria-current`, and only the items
   * that lead somewhere (one given an `href`, and one rendering a consumer's own element)
   * participate in the active state.
   *
   * @default true
   */
  readonly isNavigation?: boolean;
  /**
   * The classes the rail merges onto every one of its items, ahead of the classes an item is given
   * directly, so an item's own `className` wins where the two conflict.
   */
  readonly itemClassName?: string;
  readonly itemVariant?: `${SidebarItemVariant}`;
  readonly labelFontSize?: `${FontSize}`;
  /**
   * The classes merged onto the rail's own surface, the element inside the inset frame that carries
   * the raised background and border, after the classes that element sets itself so they win a
   * conflict.
   */
  readonly surfaceClassName?: string;
  /**
   * The edge an item's tooltip opens from, for the forms that render one.
   *
   * The rail declares it because it follows from where the rail is docked, which no item knows. The
   * default suits the left-docked rail every surface renders today; a rail docked to another edge
   * names the side that opens away from it rather than over it.
   *
   * @default 'right'
   */
  readonly tooltipSide?: SidebarTooltipSide;
  /**
   * The active item as a controlled value: the consumer derives it, typically from the location,
   * and the rail follows it, holding a reader's pick only optimistically until this value catches
   * up.
   */
  readonly value?: V;
}

/**
 * Defines the two ways a rail declares its items, so that a consumer cannot supply both.
 *
 * The data form keeps a fixed rail to one expression; the composed form is what a consumer reaches
 * for when an item needs a wrapper, its own boundary, or a prop no definition carries.
 *
 * Only the data form carries {@link SidebarSelectHandler}: it is the form in which the rail knows
 * every item, so it can wire one handler onto each of them and hand back the exact value type the
 * definitions declared. A composed rail's items are opaque to it, and each one reports through its
 * own `onSelect` instead.
 */
type SidebarItemsDeclaration<V extends string> =
  | { readonly children: ReactNode; readonly items?: never; readonly onValueChange?: never }
  | {
      readonly children?: never;
      readonly items: SidebarItemDefinitions<V>;
      readonly onValueChange?: SidebarSelectHandler<V>;
    };

export type SidebarProps<V extends string = string> = Omit<
  HTMLAttributes<HTMLElement>,
  'children' | 'onChange'
> &
  SidebarItemsDeclaration<V> &
  SidebarOwnProps<V>;

export const Sidebar = <V extends string>({
  children,
  className,
  defaultValue,
  form = SidebarItemForms.Expanded,
  isInset = true,
  isNavigation = true,
  itemClassName,
  items,
  itemVariant,
  labelFontSize,
  onValueChange,
  style,
  surfaceClassName,
  tooltipSide = 'right',
  value,
  width,
  ...props
}: SidebarProps<V>): ReactElement => {
  const Element = isNavigation ? 'nav' : 'div';
  return (
    <SidebarProvider
      defaultValue={defaultValue}
      form={form}
      isNavigation={isNavigation}
      itemClassName={itemClassName}
      items={items}
      itemVariant={itemVariant}
      labelFontSize={labelFontSize}
      tooltipSide={tooltipSide}
      type={SidebarArrangement.Rail}
      value={value}
    >
      <SidebarInsetFrame
        className={isInset ? className : undefined}
        isInset={isInset}
        style={style}
        width={width}
      >
        <Element
          {...props}
          className={cn(
            '@container/sidebar',
            'flex h-full flex-col py-2',
            { 'raised-surface': isInset },
            isInset ? undefined : className,
            surfaceClassName,
          )}
          data-slot='sidebar'
          style={
            isInset || width === undefined ? style : { ...style, width: resolveSidebarWidth(width) }
          }
        >
          {items === undefined ? (
            children
          ) : (
            <SidebarContent>
              <SidebarItemList items={items} onValueChange={onValueChange} />
            </SidebarContent>
          )}
        </Element>
      </SidebarInsetFrame>
    </SidebarProvider>
  );
};
