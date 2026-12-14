import type { ElementType, FC, JSXElementConstructor, ReactElement, ReactNode } from 'react';
import { Fragment, isValidElement } from 'react';

import { flattenChildren, nodeHasRenderableContent } from './react-nodes';

export interface SlotProps {
  readonly children: ReactNode;
}

/**
 * Defines what an element's `type` can be, taken from React's own element type rather than
 * restated, so a list of components stays comparable against the `type` of any node.
 */
type SlotComponent = ReactElement['type'];

/**
 * Defines a deliberate subset of the spec's phrasing content: the text-level elements a slot's
 * wrapper legitimately carries.
 *
 * An intrinsic outside it, such as `img`, `svg`, `button`, `br`, or embedded or interactive
 * content, is treated as bringing its own layout and is left unwrapped, which is the safe failure.
 */
const PhrasingIntrinsics = new Set([
  'a',
  'abbr',
  'b',
  'code',
  'em',
  'i',
  'mark',
  'small',
  'span',
  'strong',
]);

/**
 * Defines the key a component is marked under as rendering phrasing content.
 *
 * The key comes from the global symbol registry because `example-components` can load as two module instances
 * (the server and client graphs, or duplicate bundling), where a module-local symbol or a `WeakSet`
 * would split the mark in two.
 */
const PhrasingContentMarker = Symbol.for('example-components/phrasing-content');

/**
 * Marks a component as rendering phrasing content, so a slot can wrap it in its part.
 */
export const markPhrasingContent = (component: JSXElementConstructor<never>): void => {
  Object.defineProperty(component, PhrasingContentMarker, { value: true });
};

const isPhrasingComponent = (type: SlotComponent): boolean =>
  (typeof type === 'function' || typeof type === 'object') &&
  Reflect.get(type, PhrasingContentMarker) === true;

/**
 * Returns whether a slot's node needs to be wrapped in its part component.
 *
 * The decision is whether wrapping could nest one heading inside another: an `h1`'s content model
 * is phrasing content, so an `h2` inside it is invalid markup and a screen reader announces two
 * headings for one title. A node that cannot be shown to be phrasing content is therefore left
 * unwrapped, which costs a title its type scale rather than validity and screen-reader correctness.
 *
 * @param {ReactNode} node
 *   The node handed to the slot, which may be an element, a string, a fragment, or an array of any
 *   of them.
 * @param {ElementType} Wrapper The part component the slot wraps its node in.
 * @param {readonly SlotComponent[]} alwaysWrapped
 *   The components known to render phrasing content, which wrap however opaque they are.
 */
const needsSlotWrapper = (
  node: ReactNode,
  Wrapper: ElementType,
  alwaysWrapped: readonly SlotComponent[],
): boolean => {
  if (Array.isArray(node)) {
    return flattenChildren(node).every(leaf => needsSlotWrapper(leaf, Wrapper, alwaysWrapped));
  }
  if (!isValidElement<{ readonly asChild?: unknown; readonly children?: ReactNode }>(node)) {
    return true;
  }
  if (node.type === Wrapper) {
    return false;
  }
  if (alwaysWrapped.includes(node.type)) {
    return true;
  }
  if (isPhrasingComponent(node.type)) {
    return node.props.asChild === true
      ? needsSlotWrapper(node.props.children, Wrapper, alwaysWrapped)
      : true;
  }
  if (node.type === Fragment) {
    return flattenChildren(node.props.children).every(leaf =>
      needsSlotWrapper(leaf, Wrapper, alwaysWrapped),
    );
  }
  return typeof node.type === 'string' && PhrasingIntrinsics.has(node.type);
};

/**
 * Returns a slot's node wrapped in its part component where wrapping is safe, the node in a keyed
 * fragment where it is not, and null where the node renders nothing at all.
 *
 * The keyed fragment matters because the column a slot renders into is filtered before it renders,
 * so a node with no key sees its index shift as neighboring slots come and go and React would
 * reconcile it against a neighbor's old position and remount it.
 *
 * @param {ReactNode} node
 *   The {@link ReactNode} that the slot renders, only when it has actual renderable content.
 * @param {string} key The key the node takes in the column it renders into.
 * @param {FC<SlotProps>} Wrapper The part component the slot wraps its node in.
 * @param {readonly SlotComponent[]} alwaysWrapped
 *   The components known to render phrasing content, which wrap however opaque they are.
 *
 * @returns {null | ReactNode} The slotted node, or null when it renders nothing.
 */
export const slotNode = (
  node: ReactNode,
  key: string,
  Wrapper: FC<SlotProps>,
  alwaysWrapped: readonly SlotComponent[] = [],
): null | ReactNode => {
  if (!nodeHasRenderableContent(node)) {
    return null;
  }
  return needsSlotWrapper(node, Wrapper, alwaysWrapped) ? (
    <Wrapper key={key}>{node}</Wrapper>
  ) : (
    <Fragment key={key}>{node}</Fragment>
  );
};

/**
 * Returns a slot's node wrapped in its part component unless it already is one, and null where the
 * node renders nothing at all.
 *
 * Serves as the counterpart to {@link slotNode} for a wrapper whose content model cannot be
 * violated by what it holds. The counterpart declines to wrap anything it cannot prove is phrasing
 * content, because wrapping a block in a heading is invalid markup and an opaque component might
 * render one. A wrapper that admits any content has no such hazard, so declining would be the wrong
 * default: it would leave an icon (a component, and therefore opaque) outside the box that
 * positions it, for a danger that does not exist here.
 *
 * @param {ReactNode} node
 *   The node handed to the slot, which may be an element, a string, a fragment, or an array of any
 *   of them.
 * @param {string} key The key the node takes in the column it renders into.
 * @param {FC<SlotProps>} Wrapper The part component the slot wraps its node in.
 *
 * @returns {null | ReactNode} The slotted node, or null when it renders nothing.
 */
export const slotAnyNode = (
  node: ReactNode,
  key: string,
  Wrapper: FC<SlotProps>,
): null | ReactNode => {
  if (!nodeHasRenderableContent(node)) {
    return null;
  }
  return isValidElement(node) && node.type === Wrapper ? (
    <Fragment key={key}>{node}</Fragment>
  ) : (
    <Wrapper key={key}>{node}</Wrapper>
  );
};
