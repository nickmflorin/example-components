import type { FC } from 'react';

import type { BreadcrumbsProps } from '../../navigation/breadcrumbs/Breadcrumbs';

import { cn } from '../../../lib';
import { Breadcrumbs } from '../../navigation/breadcrumbs/Breadcrumbs';

import { PageKickerClassNames } from './style';

export type PageTrailProps = BreadcrumbsProps;

export const PageTrail: FC<PageTrailProps> = ({ className, ...props }) => (
  <Breadcrumbs {...props} className={cn(PageKickerClassNames, className)} />
);
