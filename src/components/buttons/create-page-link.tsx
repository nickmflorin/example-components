import type { ReactElement } from 'react';

import type { LinkBaseProps, LinkNameProps } from './types/links';
import type { PathParameters } from '../../site/pages/patterns';
import type {
  PageConfiguration,
  PageId,
  PagePath,
  PagesConfiguration,
} from '../../site/pages/types';

import { Link } from './Link';

/**
 * Defines the prop that supplies the parameters a page's path declares, which is absent entirely
 * for a page whose path declares none.
 */
type PageLinkParams<
  T extends readonly PageConfiguration[],
  I extends PageId<T>,
> = keyof PathParameters<PagePath<T, I>> extends never
  ? { readonly params?: never }
  : { readonly params: PathParameters<PagePath<T, I>> };

export type PageLinkProps<
  T extends readonly PageConfiguration[],
  I extends PageId<T>,
> = LinkNameProps & Omit<LinkBaseProps, 'to'> & PageLinkParams<T, I> & { readonly page: I };

export type PageLinkComponent<T extends readonly PageConfiguration[]> = <I extends PageId<T>>(
  props: PageLinkProps<T, I>,
) => ReactElement;

/**
 * Resolves the parameters a page's destination is constructed from, defaulting to none.
 *
 * Reaching the fallback means the page took the branch of {@link PageLinkParams} where the prop is
 * absent, so its path declares no parameters, `PathParameters<P>` has no keys, and the empty object
 * is the whole of them. The type parameter `P` is still unresolved inside this body, so the checker
 * cannot draw that connection on its own.
 */
const resolvePathParameters = <P extends string>(
  params: PathParameters<P> | undefined,
): PathParameters<P> => params ?? ({} as PathParameters<P>);

/**
 * Builds the link component for an application's page configuration, which resolves a destination
 * from a page identifier and the parameters that page's path declares.
 */
export const createPageLink = <T extends readonly PageConfiguration[]>(
  pages: PagesConfiguration<T>,
): PageLinkComponent<T> => {
  const PageLink = <I extends PageId<T>>({
    page,
    params,
    ...props
  }: PageLinkProps<T, I>): ReactElement => (
    <Link {...props} to={pages.constructPath(page, resolvePathParameters(params))} />
  );
  return PageLink;
};
