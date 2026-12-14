import type { FC } from 'react';

import type { UserMessageAlignment, UserMessageDensity, UserMessageLayoutProps } from './types';
import type { IconSource } from '../../../lib/icons';
import type { IconCircleProps } from '../../icons/IconCircle';

import { Status } from '../../../appearance/enums';
import { cn } from '../../../lib';
import { iconRenders } from '../../../lib/icons';
import { Icon } from '../../icons/Icon';
import { IconCircle } from '../../icons/IconCircle';
import { StatusIcon } from '../../statuses/StatusIcon';

import { useUserMessageLayout } from './hooks';
import { UserMessageTitleLine } from './UserMessageTitleLine';

export interface UserMessageIconProps
  extends Omit<IconCircleProps, 'children' | 'status'>, Pick<UserMessageLayoutProps, 'density'> {
  /**
   * The glyph the badge shows in place of the one its status would, as the icon component or as
   * rendered output.
   */
  readonly icon?: IconSource;
  /**
   * Whether the glyph sits in a tinted circle rather than standing bare in the tint's colour.
   *
   * @default false
   */
  readonly isCircled?: boolean;
  /**
   * The status whose glyph the badge falls back to and whose tint it wears under the status tone,
   * or a neutral tint when absent.
   */
  readonly status?: `${Status}`;
}

const AlignmentCircleHeights: Record<UserMessageAlignment, Record<UserMessageDensity, string>> = {
  center: {
    lg: 'h-14',
    md: 'h-11',
    responsive: 'h-8 user-message-md:h-11 user-message-lg:h-14',
    sm: 'h-8',
  },
  left: {
    lg: 'h-9',
    md: 'h-7',
    responsive: 'h-5 user-message-md:h-7 user-message-lg:h-9',
    sm: 'h-5',
  },
};

const AlignmentGlyphHeights: Record<UserMessageAlignment, Record<UserMessageDensity, string>> = {
  center: {
    lg: 'h-9',
    md: 'h-7',
    responsive: 'h-5 user-message-md:h-7 user-message-lg:h-9',
    sm: 'h-5',
  },
  left: {
    lg: 'h-6',
    md: 'h-5',
    responsive: 'h-4 user-message-md:h-5 user-message-lg:h-6',
    sm: 'h-4',
  },
};

/**
 * Defines whether an alignment sets the badge beside the title, where it sits on the title's first
 * line, rather than above it.
 */
const AlignmentTitleLines: Record<UserMessageAlignment, boolean> = {
  center: false,
  left: true,
};

const StatusGlyphColors: Record<`${Status}`, string> = {
  [Status.Empty]: 'text-empty-vivid',
  [Status.Error]: 'text-error-vivid',
  [Status.Info]: 'text-info-vivid',
  [Status.Success]: 'text-success-vivid',
  [Status.Warning]: 'text-warning-vivid',
};

export const UserMessageIcon: FC<UserMessageIconProps> = ({
  className,
  density: densityProp,
  icon,
  isCircled = false,
  status,
  ...props
}) => {
  const { alignment, density, isTinted } = useUserMessageLayout({ density: densityProp });
  const glyph: IconSource =
    icon === undefined && status !== undefined ? <StatusIcon status={status} /> : icon;
  const tint = isTinted ? status : undefined;
  if (!iconRenders(glyph)) {
    return null;
  }
  const badge = isCircled ? (
    <IconCircle
      {...props}
      className={cn(AlignmentCircleHeights[alignment][density], className)}
      status={tint}
    >
      <Icon icon={glyph} />
    </IconCircle>
  ) : (
    <span
      aria-hidden
      {...props}
      className={cn(
        'inline-flex aspect-square w-auto shrink-0 items-center justify-center [&>svg]:size-full',
        AlignmentGlyphHeights[alignment][density],
        tint === undefined ? 'text-muted-foreground' : StatusGlyphColors[tint],
        className,
      )}
    >
      <Icon icon={glyph} />
    </span>
  );
  return AlignmentTitleLines[alignment] ? (
    <UserMessageTitleLine aria-hidden={props['aria-hidden'] ?? true}>{badge}</UserMessageTitleLine>
  ) : (
    badge
  );
};
