import type { ReactElement, ReactNode } from 'react';

/**
 * Defines the subset of {@link ReactNode} union members that result in actual content rendering on
 * the screen. The subset does not account for an empty string.
 */
export type RenderableReactNode =
  | Extract<ReactNode, number | ReactElement | string>
  | Iterable<RenderableReactNode>;
