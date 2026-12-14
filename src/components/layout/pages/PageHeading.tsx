import type { ComponentProps, FC, ReactNode } from 'react';

import { cn } from '../../../lib';
import { slotNode } from '../../../lib/react/slot';

import { PageEyebrow } from './PageEyebrow';
import { PageTitle } from './PageTitle';
import { PageTitleAccent } from './PageTitleAccent';

export interface PageSlotProps {
  readonly children: ReactNode;
}

export interface PageHeadingProps extends ComponentProps<'div'> {
  readonly eyebrow?: ReactNode;
}

const AlwaysWrapped = [PageTitleAccent];

export const PageHeading: FC<PageHeadingProps> = ({ children, eyebrow, ...props }) => {
  const title = slotNode(children, 'title', PageTitle, AlwaysWrapped);
  if (!title) {
    return null;
  }

  const heading = [slotNode(eyebrow, 'eyebrow', PageEyebrow, AlwaysWrapped), title];
  return (
    <div
      data-testid='page-header-heading'
      {...props}
      className={cn('flex flex-col gap-0.5', props.className)}
    >
      {heading}
    </div>
  );
};
