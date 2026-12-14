import type { ComponentProps, FC, ReactNode } from 'react';

import { cn, nodeHasRenderableContent } from '../../../lib';
import { slotNode } from '../../../lib/react/slot';

import { PageActions } from './PageActions';
import { PageDescription } from './PageDescription';
import { PageHeading } from './PageHeading';
import { PageTitleAccent } from './PageTitleAccent';
import { PageHeaderScrollbarClearanceClasses } from './style';

export interface PageSlotProps {
  readonly children: ReactNode;
}

export interface PageHeaderProps extends ComponentProps<'header'> {
  readonly actions?: ReactNode;
  readonly description?: ReactNode;
  readonly eyebrow?: ReactNode;
}

/**
 * Defines the components a page header's slots wrap however opaque they are.
 *
 * {@link PageTitleAccent} renders a `span` by construction, so a title carrying one is still
 * phrasing content and the title wrapper is safe to apply.
 */
const AlwaysWrapped = [PageTitleAccent];

export const PageHeader: FC<PageHeaderProps> = ({
  actions,
  children,
  className,
  description,
  eyebrow,
  ...props
}) => {
  const descriptionSlot = slotNode(description, 'description', PageDescription, AlwaysWrapped);
  const actionsSlot = slotNode(actions, 'actions', PageActions, AlwaysWrapped);

  const hasTitle = nodeHasRenderableContent(children);
  const hasColumn = hasTitle || descriptionSlot !== null;
  if (!hasColumn && actionsSlot === null) {
    return null;
  }
  return (
    <header
      {...props}
      className={cn('flex items-start gap-4', PageHeaderScrollbarClearanceClasses, className)}
    >
      {hasColumn ? (
        <div className='flex min-w-0 flex-col gap-1 lg:gap-1.5' data-testid='page-header-column'>
          {hasTitle ? <PageHeading eyebrow={eyebrow}>{children}</PageHeading> : null}
          {descriptionSlot}
        </div>
      ) : null}
      {actionsSlot === null ? null : (
        <div className='ml-auto flex items-center' data-testid='page-header-actions'>
          {actionsSlot}
        </div>
      )}
    </header>
  );
};
