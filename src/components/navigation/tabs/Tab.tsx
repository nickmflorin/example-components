import type { HTMLAttributes, MouseEvent, ReactElement, ReactNode } from 'react';
import { cloneElement } from 'react';

import { useRender } from '@base-ui/react/use-render';
import { pruneObject } from '@example/lib/primitives';

import type { TabDefinition } from './types';

import { cn } from '../../../lib';
import { StripCount } from '../../strips/StripCount';
import { StripItem } from '../../strips/StripItem';
import { StripItemTooltip } from '../../strips/StripItemTooltip';
import { StripItemState } from '../../strips/util/item-states';
import { optimizedStripItemPadding } from '../../strips/util/item-widths';

import { tabClasses } from './classes';
import { useTabs } from './hooks/use-tabs';
import { TabIcon } from './TabIcon';
import { TabLabel } from './TabLabel';
import { TabIconPlacements } from './types';

const TabPaddingPx = 16;

const CompactTabPaddingPx = 12;

interface TabElementAttributesParameters {
  readonly href: string | undefined;
  readonly isActive: boolean;
  readonly isNavigation: boolean;
  readonly render: ReactElement | undefined;
}

/**
 * Builds the attributes whose presence depends on what a tab renders as: a link given an `href`, a
 * consumer's own element, or the button a tab falls back to.
 *
 * Each is absent rather than present holding undefined, because these are merged onto the supplied
 * element and a component that derives its own would have the value it just computed spread back
 * off, as happens to a router link given a destination rather than an href, or React Router's
 * `NavLink`, which sets `aria-current` for itself.
 *
 * The `aria-current` attribute belongs to the navigating rail alone. Assistive technology reads it
 * inside a `nav` landmark for which page the reader is on, and it is meaningless on a rail whose
 * items reveal a panel without leaving the document.
 */
const tabElementAttributes = ({
  href,
  isActive,
  isNavigation,
  render,
}: TabElementAttributesParameters) => ({
  ...(href === undefined ? {} : { href }),
  ...(isActive && isNavigation ? { 'aria-current': 'page' as const } : {}),
  ...(href === undefined && render === undefined ? { type: 'button' as const } : {}),
});

interface TabPatternAttributesParameters {
  readonly isActive: boolean;
  readonly isNavigation: boolean;
}

/**
 * Builds the attributes that make an item a tab rather than a link, which a navigating rail carries
 * none of.
 *
 * The `tab` role and `aria-selected` describe an item that reveals a panel inside this document,
 * and the roving tabindex is the movement model that goes with them: one item in the tab order, the
 * rest reached by arrow keys. On a rail whose items replace the document, all three are wrong: the
 * role promises a `tabpanel` relationship that does not exist, and the roving tabindex takes the
 * inactive links out of reach of the Tab key, which is the only key a reader tries inside a `nav`.
 */
const tabPatternAttributes = ({ isActive, isNavigation }: TabPatternAttributesParameters) =>
  isNavigation
    ? {}
    : { 'aria-selected': isActive, role: 'tab' as const, tabIndex: isActive ? 0 : -1 };

/**
 * Re-parents the element a consumer supplied, so that the tab's own content becomes its children.
 *
 * The supplied element's children take precedence over the ones merged onto it, so a link written
 * as `<Link to='/library'>Saved</Link>` would otherwise render without the tab's icon and count.
 */
const withTabContent = (element: ReactElement, content: ReactNode): ReactElement =>
  cloneElement(element, undefined, content);

export type TabProps<V extends string = string> = Omit<
  HTMLAttributes<HTMLElement>,
  'children' | 'onSelect'
> &
  TabDefinition<V>;

/**
 * A component that renders a single tab inside of the {@link Tabs} component, where the {@link Tab}
 * rendered element can behave as a link, a button, or a custom element that handles navigation for
 * the {@link Tab} in the consumer.
 *
 * The component replaces the vendored shadcn {@link TabsTrigger} at
 * `example-components/components/navigation/tabs/legacy`, which is deprecated.
 */
export const Tab = <V extends string>({
  className,
  count,
  href,
  icon,
  label,
  onClick,
  onSelect,
  overflow: _overflow,
  overflowPriority: _overflowPriority,
  render,
  style,
  value,
  ...props
}: TabProps<V>): ReactElement => {
  const {
    activeValue,
    hasIndicator,
    iconPlacement,
    isActiveOutlined,
    isCompact,
    isEqual,
    isIconOnly,
    isNavigation,
    labelsByValue,
    longestLabelLength,
    select,
  } = useTabs();
  const isActive = activeValue === value;
  const listedLabel = labelsByValue.get(value);
  const padding =
    longestLabelLength === undefined || isIconOnly || listedLabel === undefined
      ? undefined
      : optimizedStripItemPadding({
          labelLength: listedLabel.length,
          leadingPx: isCompact ? CompactTabPaddingPx : TabPaddingPx,
          longestLabelLength,
          trailingPx: isCompact ? CompactTabPaddingPx : TabPaddingPx,
        });

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    select(value);
    onSelect?.(value);
    onClick?.(event);
  };

  const content = (
    <>
      {icon === undefined || !TabIconPlacements[iconPlacement].isRowIconVisible ? null : (
        <TabIcon icon={icon} />
      )}
      <TabLabel data-strip-label>
        <span>{label}</span>
        {count === undefined ? null : <StripCount count={count} />}
      </TabLabel>
    </>
  );
  const element = useRender({
    defaultTagName: href === undefined ? 'button' : 'a',
    props: {
      ...props,
      children: content,
      className: cn(tabClasses({ isCompact, isEqual }), className),
      'data-slot': 'tab',
      'data-state': isActive ? 'active' : 'inactive',
      'data-strip-item': value,
      'data-value': value,
      onClick: handleClick,
      ...pruneObject({ style: padding === undefined ? style : { ...padding, ...style } }),
      ...tabPatternAttributes({ isActive, isNavigation }),
      ...tabElementAttributes({ href, isActive, isNavigation, render }),
    },
    render: render === undefined ? undefined : withTabContent(render, content),
  });
  return (
    <StripItemTooltip isIconOnly={isIconOnly} label={label}>
      <StripItem
        isOutlined={isActiveOutlined}
        isSurfaceDrawn={!hasIndicator}
        state={isActive ? StripItemState.Selected : StripItemState.Idle}
      >
        {element}
      </StripItem>
    </StripItemTooltip>
  );
};
