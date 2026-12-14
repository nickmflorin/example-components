import type { ReactNode } from 'react';
import { Children, Fragment, isValidElement } from 'react';

const collectRenderableNodes = (node: ReactNode, accumulated: ReactNode[]): void => {
  for (const child of Children.toArray(node)) {
    if (typeof child === 'string') {
      if (child.trim() !== '') {
        accumulated.push(child);
      }
    } else if (
      isValidElement<{ readonly children?: ReactNode }>(child) &&
      child.type === Fragment
    ) {
      collectRenderableNodes(child.props.children, accumulated);
    } else {
      accumulated.push(child);
    }
  }
};

/**
 * Flattens a node into the flat array of its renderable leaves, recursing through fragments and
 * discarding what renders nothing at each level: `null`, `undefined`, booleans, blank strings, and
 * fragments whose children flatten to nothing.
 */
export const flattenChildren = (children: ReactNode): readonly ReactNode[] => {
  const flattened: ReactNode[] = [];
  collectRenderableNodes(children, flattened);
  return flattened;
};

/**
 * Returns whether a node will put anything on the page, which is whether {@link flattenChildren}
 * leaves anything of it. A `0` is renderable (falsy but rendered), and blank strings, booleans and
 * fragments of nothing are not.
 *
 * The check inspects the node, never what the node renders: a component returning `null` still
 * counts as renderable content, because deciding otherwise would mean rendering the component,
 * which a predicate cannot do.
 */
export const nodeHasRenderableContent = (node: ReactNode): boolean =>
  flattenChildren(node).length > 0;
