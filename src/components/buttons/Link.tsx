import type { FC } from 'react';

import type { LinkProps } from './types/links';

import { cn } from '../../lib';
import { destinationHref } from '../../lib/navigation/href';
import { isDestination } from '../../lib/navigation/typeguards';

import { useConsumerLink } from './context/consumer-link-context';

const NewTabProps = { rel: 'noopener noreferrer', target: '_blank' } as const;

/**
 * Renders the base link for in-app navigation and external destinations, in this package and in
 * every consuming app.
 *
 * The package's components have to stay framework agnostic, so they render links through this
 * component instead of a framework-specific link such as `react-router`'s `Link`. Each consuming
 * app supplies the link implementation specific to its framework and tooling, so none of it is
 * embedded here.
 */
export const Link: FC<LinkProps> = ({
  children,
  className,
  isLocalized = true,
  prefetch,
  shouldOpenInNewTab = false,
  shouldPreserveScroll = false,
  to,
  ...props
}) => {
  const ConsumerLink = useConsumerLink();
  const newTabProps = shouldOpenInNewTab ? NewTabProps : undefined;
  const linkClassName = cn(
    'focus-visible:ring-2 focus-visible:ring-ring/50',
    'focus-visible:border-transparent dark:focus-visible:border-transparent',
    className,
  );
  if (ConsumerLink === null || isDestination(to, 'external')) {
    return (
      <a
        {...props}
        {...newTabProps}
        className={linkClassName}
        data-focus-ring=''
        href={destinationHref(to)}
      >
        {children}
      </a>
    );
  }
  return (
    /* eslint-disable-next-line react-hooks/static-components -- a false positive: the rule taints
       every value a call produced, and reads nothing else, so it cannot see that this one is the
       component the application declared at its root. That is a module-scope reference, identical
       on every render, so `element.type` never changes and no link remounts. */
    <ConsumerLink
      {...props}
      {...newTabProps}
      className={linkClassName}
      data-focus-ring=''
      isLocalized={isLocalized}
      prefetch={prefetch}
      shouldPreserveScroll={shouldPreserveScroll}
      to={to}
    >
      {children}
    </ConsumerLink>
  );
};
