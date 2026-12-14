import type { ComponentProps, ComponentType, ReactNode } from 'react';
import { isValidElement } from 'react';

import type { LucideIcon } from 'lucide-react';

/**
 * Defines an icon handed over as the component itself, in either of the two forms such a component
 * takes here.
 *
 * {@link LucideIcon} is named alongside {@link ComponentType} rather than covered by it, because a
 * Lucide icon is built with `forwardRef` and a `ForwardRefExoticComponent` is not a
 * {@link ComponentType}. Between them the two admit every icon this repository has: the Lucide set,
 * and the hand-drawn marks under `src/components/icons`, which are plain functions.
 *
 * Both arms are typed over `svg` props, which is what lets a slot hand the component a class or a
 * `data-*` attribute rather than reaching it through a descendant selector. A component declaring
 * no props of its own still satisfies that, since a parameter type only has to be wider than what
 * the caller passes.
 */
export type IconComponentSource = ComponentType<ComponentProps<'svg'>> | LucideIcon;

/**
 * Defines the two ways an icon may be given to a slot that renders one: as the icon component
 * itself, or as whatever the consumer wants rendered in the icon's place.
 *
 * Handing over the component is the common case, because an icon registry holds components rather
 * than elements, so a caller writes `icon={lane.icon}` rather than `icon={<lane.icon />}`.
 */
export type IconSource = IconComponentSource | ReactNode;

/**
 * Defines the side of its label an icon renders on.
 */
export enum IconPosition {
  Left = 'left',
  Right = 'right',
}

const ReactPortalType = Symbol.for('react.portal');

/**
 * Returns whether an object node is something React renders rather than something it calls.
 *
 * A portal from `createPortal` and, under React 19, a promise reach a slot as rendered output
 * alongside an element and an array of nodes. Neither is an array and `isValidElement` is false for
 * both, so each would otherwise be handed to `createElement`, which throws on it.
 *
 * @param {object} node The non-null object the consumer supplied.
 */
const rendersAsOutput = (node: object): boolean =>
  Array.isArray(node) ||
  isValidElement(node) ||
  ('$$typeof' in node && node.$$typeof === ReactPortalType) ||
  ('then' in node && typeof node.then === 'function');

/**
 * Narrows an icon to the component to render, as against an icon that arrived as rendered output.
 *
 * A Lucide icon is built with `forwardRef`, so it is an object rather than a function, as are the
 * `memo` and `lazy` forms. Treating an object that React does not render as output as a component
 * type admits those forms without naming each one, which is why {@link rendersAsOutput} rather than
 * an element check alone decides it.
 */
export const isIconComponent = (icon: IconSource): icon is IconComponentSource =>
  typeof icon === 'function' ||
  (typeof icon === 'object' && icon !== null && !rendersAsOutput(icon));
