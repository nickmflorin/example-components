import type { FC, HTMLAttributes, ReactElement, ReactNode } from 'react';
import { cloneElement } from 'react';

import { useRender } from '@base-ui/react/use-render';

import type { UserMessageAlignment, UserMessageDensity, UserMessageLayoutProps } from './types';

import { Status } from '../../../appearance/enums';
import { cn } from '../../../lib';

import { UserMessageTitleMetrics } from './constants';
import { useUserMessageLayout } from './hooks';

/**
 * Defines the props of {@link UserMessageTitle}, extended from the attributes every element shares
 * rather than from one element's props, because {@link UserMessageTitleProps.render} replaces the
 * root element and so no single element's props describe it.
 */
export interface UserMessageTitleProps extends HTMLAttributes<HTMLElement>, UserMessageLayoutProps {
  readonly children: ReactNode;
  /**
   * The element the title renders as in place of a paragraph, such as a heading at the level the
   * message's place on the page calls for.
   *
   * The element's own classes are merged after the title's, so they win where the two conflict.
   */
  readonly render?: ReactElement<{ readonly className?: string }>;
}

const DensityWeights: Record<UserMessageDensity, string> = {
  lg: 'font-bold tracking-[-0.01em]',
  md: 'font-semibold',
  responsive: 'font-semibold user-message-lg:font-bold user-message-lg:tracking-[-0.01em]',
  sm: 'font-semibold',
};

const AlignmentTexts: Record<UserMessageAlignment, string> = {
  center: 'text-center',
  left: 'text-left',
};

const StatusTitleColors: Record<`${Status}`, string> = {
  [Status.Empty]: 'text-empty-title',
  [Status.Error]: 'text-error-title',
  [Status.Info]: 'text-info-title',
  [Status.Success]: 'text-success-title',
  [Status.Warning]: 'text-warning-title',
};

export const UserMessageTitle: FC<UserMessageTitleProps> = ({
  alignment,
  className,
  density,
  id,
  render,
  ...props
}) => {
  const appearance = useUserMessageLayout({ alignment, density });
  return useRender({
    defaultTagName: 'p',
    props: {
      ...props,
      className: cn(
        UserMessageTitleMetrics[appearance.density],
        DensityWeights[appearance.density],
        AlignmentTexts[appearance.alignment],
        appearance.isTinted && appearance.status !== undefined
          ? StatusTitleColors[appearance.status]
          : undefined,
        className,
        render?.props.className,
      ),
      id: id ?? appearance.titleId,
    },
    render: render === undefined ? undefined : cloneElement(render, { className: undefined }),
  });
};
