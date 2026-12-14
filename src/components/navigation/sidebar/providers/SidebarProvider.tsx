import type { ReactElement, ReactNode } from 'react';
import { useCallback, useMemo } from 'react';

import type { FontSize } from '../../../../appearance/enums';
import type { SidebarContextValue } from '../context/sidebar';
import type { SidebarItemDefinitions, SidebarItemForm, SidebarTooltipSide } from '../types';

import { useActiveValue } from '../../hooks/use-active-value';
import { SidebarArrangement, SidebarContext } from '../context/sidebar';
import { SidebarItemForms, SidebarItemVariant } from '../types';

interface SidebarProviderOwnProps<V extends string> {
  readonly children: ReactNode;
  /**
   * The item that is active before the reader picks one, on an arrangement whose active value is
   * not controlled.
   */
  readonly defaultValue?: V;
  /**
   * Whether the arrangement is site navigation rather than a set of controls over one view.
   *
   * Required rather than defaulted, because every arrangement resolves its own default before
   * reaching the provider, so a second default here could never be the one that applied.
   */
  readonly isNavigation: boolean;
  readonly itemClassName?: string;
  /**
   * The items an arrangement was given as data, which is where an uncontrolled active value takes
   * its first item from. A composed arrangement passes none, and starts with no active item,
   * because its children are opaque to it.
   */
  readonly items?: SidebarItemDefinitions<V>;
  readonly labelFontSize?: `${FontSize}`;
  /**
   * A callback invoked after an item reports that the reader picked it, for an arrangement with
   * something of its own to do about that.
   *
   * The callback is supplied on the provider rather than left to each item because a composed
   * arrangement's children are opaque to it, and a drawer whose items reported only through their
   * own handlers would stay open over the surface one of them just opened.
   */
  readonly onSelect?: (value: string) => void;
  readonly value?: V;
}

/**
 * Defines what each arrangement settles, so that neither can be given the other's.
 *
 * Only a rail carries a form, an item variant and a tooltip placement: a drawer renders its items
 * expanded and as navigation, which is the presentation the arrangement exists to reach, and has no
 * tooltip to place.
 */
type SidebarArrangementProps =
  | {
      readonly form?: never;
      readonly itemVariant?: never;
      readonly tooltipSide?: never;
      readonly type: typeof SidebarArrangement.Drawer;
    }
  | {
      readonly form?: SidebarItemForm;
      readonly itemVariant?: `${SidebarItemVariant}`;
      readonly tooltipSide?: SidebarTooltipSide;
      readonly type: typeof SidebarArrangement.Rail;
    };

export type SidebarProviderProps<V extends string = string> = SidebarArrangementProps &
  SidebarProviderOwnProps<V>;

export const SidebarProvider = <V extends string>({
  children,
  defaultValue,
  form = SidebarItemForms.Expanded,
  isNavigation,
  itemClassName,
  items,
  itemVariant = SidebarItemVariant.Navigation,
  labelFontSize,
  onSelect,
  tooltipSide = 'right',
  type,
  value,
}: SidebarProviderProps<V>): ReactElement => {
  const { activeValue, select } = useActiveValue({
    defaultValue: defaultValue ?? items?.at(0)?.value,
    value,
  });

  const reportSelection = useCallback(
    (selected: string) => {
      select(selected);
      onSelect?.(selected);
    },
    [onSelect, select],
  );

  const context = useMemo(
    (): SidebarContextValue =>
      type === SidebarArrangement.Rail
        ? {
            activeValue,
            form,
            isNavigation,
            itemClassName,
            itemVariant,
            labelFontSize,
            select: reportSelection,
            tooltipSide,
            type,
          }
        : {
            activeValue,
            form: SidebarItemForms.Expanded,
            isNavigation,
            itemClassName,
            itemVariant: SidebarItemVariant.Navigation,
            labelFontSize,
            select: reportSelection,
            type,
          },
    [
      activeValue,
      form,
      isNavigation,
      itemClassName,
      itemVariant,
      labelFontSize,
      reportSelection,
      tooltipSide,
      type,
    ],
  );
  return <SidebarContext value={context}>{children}</SidebarContext>;
};
