import type { ComponentProps, ComponentType, ReactNode } from 'react';

import type { DestinationParts } from '../../../lib/navigation/types';

/**
 * Defines where a link goes: one string, or the parts of a location so a link can change only the
 * query or the fragment of the page it is on.
 */
export type LinkDestination = DestinationParts | string;

/**
 * Defines when a link preloads its destination ahead of the navigation.
 */
export type LinkPrefetch = 'intent' | 'none' | 'render' | 'viewport';

export interface ConsumerLinkProps extends Omit<ComponentProps<'a'>, 'children' | 'href'> {
  readonly children: ReactNode;
  /**
   * Whether the destination is resolved against the reader's locale before it is navigated to.
   */
  readonly isLocalized: boolean;
  /**
   * The moment the destination is preloaded ahead of the navigation.
   */
  readonly prefetch?: LinkPrefetch;
  /**
   * Whether the navigation keeps the reader's scroll position instead of returning to the top.
   */
  readonly shouldPreserveScroll: boolean;
  readonly to: LinkDestination;
}

/**
 * Defines the component a consuming application provides to {@link ConsumerLinkProvider} as its own
 * link implementation, for the framework and app-level details this package does not know.
 */
export type ConsumerLinkComponent = ComponentType<ConsumerLinkProps>;

export interface LinkBaseProps extends Omit<ComponentProps<'a'>, 'children' | 'href'> {
  /**
   * Whether the destination is resolved against the reader's locale before it is navigated to.
   *
   * @default true
   */
  readonly isLocalized?: boolean;
  /**
   * The moment the destination is preloaded ahead of the navigation.
   */
  readonly prefetch?: LinkPrefetch;
  /**
   * Whether the destination opens in a new tab, in place of any `target` or `rel` the caller
   * passes.
   *
   * @default false
   */
  readonly shouldOpenInNewTab?: boolean;
  /**
   * Whether the navigation keeps the reader's scroll position instead of returning to the top, for
   * a link that changes the list beside the reader rather than the page they are on.
   *
   * @default false
   */
  readonly shouldPreserveScroll?: boolean;
  readonly to: LinkDestination;
}

/**
 * Defines where a link takes its accessible name from: its children, or `aria-label` or
 * `aria-labelledby` when it has none.
 *
 * A link with no text content is announced by a screen reader as its destination, so a link without
 * children is required to carry a name of its own.
 */
export type LinkNameProps =
  | { readonly 'aria-label': string; readonly children?: undefined }
  | { readonly 'aria-label'?: string; readonly children: ReactNode }
  | { readonly 'aria-labelledby': string; readonly children?: undefined };

export type LinkProps = LinkBaseProps & LinkNameProps;
