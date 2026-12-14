import type { ComponentProps, FC, ReactElement, ReactNode } from 'react';
import { isValidElement, useEffect, useEffectEvent, useId, useState } from 'react';

import type { UserMessageAlignment, UserMessageDensity, UserMessageVariant } from './types';
import type { UserMessageProviderProps } from './UserMessageProvider';
import type { UserMessageTitleProps } from './UserMessageTitle';
import type { IconSource } from '../../../lib/icons';
import type { UserMessageQueueProps } from '../queue/types';

import { Status } from '../../../appearance/enums';
import { cn } from '../../../lib';
import { iconRenders } from '../../../lib/icons';
import { nodeHasRenderableContent } from '../../../lib/react/react-nodes';
import { slotAnyNode, slotNode } from '../../../lib/react/slot';
import { useQueuedUserMessage } from '../queue/hooks';

import { UserMessageToneTints } from './constants';
import { UserMessageActions } from './UserMessageActions';
import { UserMessageCloseButton } from './UserMessageCloseButton';
import { UserMessageDescription } from './UserMessageDescription';
import { UserMessageIcon } from './UserMessageIcon';
import { UserMessageProvider } from './UserMessageProvider';
import { UserMessageTitle } from './UserMessageTitle';

export interface UserMessageProps
  extends
    Omit<ComponentProps<'div'>, 'title'>,
    Omit<UserMessageProviderProps, 'children' | 'titleId'> {
  /**
   * The controls the reader can resolve the message with, rendered in a row beneath the
   * description.
   */
  readonly actions?: ReactNode;
  /**
   * The number of milliseconds after which the message closes itself, or never when absent.
   */
  readonly autoCloseDelay?: number;
  /**
   * The sentence beneath the title saying what happened and what the reader can do about it.
   */
  readonly children?: ReactNode;
  /**
   * The accessible name of the close button.
   *
   * @default 'Close'
   */
  readonly closeLabel?: string;
  /**
   * The line above the title, for detail about the message rather than what it says, such as where
   * it came from and when.
   */
  readonly eyebrow?: ReactNode;
  /**
   * The glyph the badge shows in place of the one {@link UserMessageProviderProps.status} implies,
   * or `null` for no badge at all.
   */
  readonly icon?: IconSource;
  /**
   * Whether the message carries a button in its corner that closes it.
   *
   * @default false
   */
  readonly isClosable?: boolean;
  /**
   * Whether the message fills the region it is given on both axes and centres itself in it, for a
   * message shown in place of content the region cannot show.
   *
   * @default false
   */
  readonly isFullView?: boolean;
  /**
   * Whether the badge's glyph sits in a tinted circle, as on a message raised on the page, rather
   * than standing bare, as in a condensed list of messages.
   *
   * @default true
   */
  readonly isIconCircled?: boolean;
  /**
   * The value whose change, compared by identity, begins a new occurrence of the message: a closed
   * message opens again, and a queued one is listed again as newly raised whether or not the reader
   * dismissed the last one.
   */
  readonly occurrence?: unknown;
  /**
   * The handler invoked once the message closes, whether through its close button or its
   * {@link UserMessageProps.autoCloseDelay}.
   */
  readonly onClose?: () => void;
  /**
   * The element the title renders as, handed to {@link UserMessageTitleProps.render}.
   *
   * A message sent to a queue drops the element, because the queue's list decides how every entry
   * is drawn.
   */
  readonly renderTitle?: UserMessageTitleProps['render'];
  /**
   * The part of the application the message comes from, which the list of a queue it is sent to
   * names above its title. A message rendered where it is written does not show the scope.
   */
  readonly scope?: ReactNode;
  /**
   * The short line naming what happened.
   */
  readonly title?: ReactNode;
  /**
   * The surface the message is drawn on: a bordered card, or nothing but the message itself.
   *
   * @default 'card'
   */
  readonly variant?: UserMessageVariant;
}

/**
 * Defines the live-region role each status is announced through.
 *
 * An alert interrupts whatever a screen reader is speaking, so it is kept to the two statuses that
 * ask the reader to act; a `status` region waits for the reader to finish.
 */
const StatusRoles: Record<`${Status}`, 'alert' | 'status'> = {
  [Status.Empty]: 'status',
  [Status.Error]: 'alert',
  [Status.Info]: 'status',
  [Status.Success]: 'status',
  [Status.Warning]: 'alert',
};

const VariantClassNames: Record<UserMessageVariant, Record<UserMessageDensity, string>> = {
  card: {
    lg: 'rounded-2xl border bg-card/80 p-8 text-card-foreground backdrop-blur-sm',
    md: 'rounded-xl border bg-card/80 p-5 text-card-foreground backdrop-blur-sm',
    responsive: cn(
      'rounded-lg border bg-card/80 p-3 text-card-foreground backdrop-blur-sm',
      'user-message-md:rounded-xl user-message-md:p-5',
      'user-message-lg:rounded-2xl user-message-lg:p-8',
    ),
    sm: 'rounded-lg border bg-card/80 p-3 text-card-foreground backdrop-blur-sm',
  },
  ghost: { lg: '', md: '', responsive: '', sm: '' },
};

const StatusSurfaces: Record<`${Status}`, string> = {
  [Status.Empty]: 'border-empty-muted bg-linear-to-b from-empty-faint to-empty-faint',
  [Status.Error]: 'border-error-muted bg-linear-to-b from-error-faint to-error-faint',
  [Status.Info]: 'border-info-muted bg-linear-to-b from-info-faint to-info-faint',
  [Status.Success]: 'border-success-muted bg-linear-to-b from-success-faint to-success-faint',
  [Status.Warning]: 'border-warning-muted bg-linear-to-b from-warning-faint to-warning-faint',
};

const VariantStatusSurfaces: Record<UserMessageVariant, null | Record<`${Status}`, string>> = {
  card: StatusSurfaces,
  ghost: null,
};

const AlignmentLayouts: Record<UserMessageAlignment, string> = {
  center: 'flex flex-col items-center',
  left: 'grid grid-cols-[auto_minmax(0,1fr)] items-start',
};

const AlignmentGaps: Record<UserMessageAlignment, Record<UserMessageDensity, string>> = {
  center: {
    lg: 'gap-4',
    md: 'gap-3',
    responsive: 'gap-2.5 user-message-md:gap-3 user-message-lg:gap-4',
    sm: 'gap-2.5',
  },
  left: {
    lg: 'gap-y-1.5',
    md: 'gap-y-1',
    responsive: 'gap-y-0.5 user-message-md:gap-y-1 user-message-lg:gap-y-1.5',
    sm: 'gap-y-0.5',
  },
};

const DensityBadgeSpacings: Record<UserMessageDensity, string> = {
  lg: 'me-4',
  md: 'me-3',
  responsive: 'me-2.5 user-message-md:me-3 user-message-lg:me-4',
  sm: 'me-2.5',
};

const DensityCloseClearances: Record<UserMessageDensity, string> = {
  lg: 'me-10',
  md: 'me-10',
  responsive: 'me-8 user-message-md:me-10',
  sm: 'me-8',
};

const DensityCenteredCloseClearances: Record<UserMessageDensity, string> = {
  lg: 'px-8',
  md: 'px-8',
  responsive: 'px-6 user-message-md:px-8',
  sm: 'px-6',
};

const VariantCloseOffsets: Record<UserMessageVariant, Record<UserMessageDensity, string>> = {
  card: {
    lg: 'end-4 top-4',
    md: 'end-3 top-3',
    responsive: cn(
      'end-2 top-2 user-message-md:end-3 user-message-md:top-3',
      'user-message-lg:end-4 user-message-lg:top-4',
    ),
    sm: 'end-2 top-2',
  },
  ghost: { lg: 'end-0 top-0', md: 'end-0 top-0', responsive: 'end-0 top-0', sm: 'end-0 top-0' },
};

const DensityWidths: Record<UserMessageDensity, string> = {
  lg: 'max-w-lg',
  md: 'max-w-md',
  responsive: 'max-w-sm user-message-md:max-w-md user-message-lg:max-w-lg',
  sm: 'max-w-sm',
};

const DensityResponsiveness: Record<UserMessageDensity, boolean> = {
  lg: false,
  md: false,
  responsive: true,
  sm: false,
};

const DensityBodyGaps: Record<UserMessageDensity, string> = {
  lg: 'gap-4',
  md: 'gap-3',
  responsive: 'gap-2 user-message-md:gap-3 user-message-lg:gap-4',
  sm: 'gap-2',
};

const DensityTextGaps: Record<UserMessageDensity, string> = {
  lg: 'gap-1.5',
  md: 'gap-1',
  responsive: 'gap-0.5 user-message-md:gap-1 user-message-lg:gap-1.5',
  sm: 'gap-0.5',
};

interface UserMessageBadgeProps {
  readonly icon?: IconSource;
  readonly isCircled: boolean;
  readonly status?: `${Status}`;
}

const UserMessageBadge: FC<UserMessageBadgeProps> = ({ icon, isCircled, status }) =>
  isValidElement(icon) && icon.type === UserMessageIcon ? (
    icon
  ) : (
    <UserMessageIcon icon={icon} isCircled={isCircled} status={status} />
  );

interface UserMessagePartsProps {
  readonly actions: ReactNode;
  /**
   * The badge, or null where it would render nothing, which a layout that reserves a track for it
   * has to know before the badge itself decides.
   */
  readonly badge: ReactNode;
  readonly closeLabel: string;
  readonly density: UserMessageDensity;
  readonly description: ReactNode;
  readonly eyebrow: ReactNode;
  readonly isClosable: boolean;
  readonly onClose: () => void;
  readonly title: ReactNode;
  readonly variant: UserMessageVariant;
}

const UserMessageRowParts: FC<UserMessagePartsProps> = ({
  actions,
  badge,
  closeLabel,
  density,
  description,
  eyebrow,
  isClosable,
  onClose,
  title,
  variant,
}) => {
  const hasEyebrow = nodeHasRenderableContent(eyebrow);
  const titleRow = hasEyebrow ? 'row-start-2' : 'row-start-1';
  const clearance = isClosable ? DensityCloseClearances[density] : null;
  return (
    <>
      {hasEyebrow ? (
        <div className={cn('col-start-2 row-start-1 min-w-0', clearance)}>{eyebrow}</div>
      ) : null}
      {badge === null ? null : (
        <div className={cn('col-start-1', titleRow, DensityBadgeSpacings[density])}>{badge}</div>
      )}
      {title === null ? null : (
        <div className={cn('col-start-2 min-w-0', titleRow, clearance)}>{title}</div>
      )}
      {description === null && actions === null ? null : (
        <div
          className={cn(
            'col-start-2 flex min-w-0 flex-col',
            DensityBodyGaps[density],
            title === null && !hasEyebrow ? clearance : null,
          )}
        >
          {description}
          {actions}
        </div>
      )}
      {isClosable ? (
        <UserMessageCloseButton
          aria-label={closeLabel}
          className={cn('absolute', VariantCloseOffsets[variant][density])}
          onClick={onClose}
        />
      ) : null}
    </>
  );
};

const UserMessageStackParts: FC<UserMessagePartsProps> = ({
  actions,
  badge,
  closeLabel,
  density,
  description,
  eyebrow,
  isClosable,
  onClose,
  title,
  variant,
}) => (
  <>
    {badge}
    <div
      className={cn(
        'flex min-w-0 flex-col items-center',
        DensityBodyGaps[density],
        isClosable ? DensityCenteredCloseClearances[density] : null,
      )}
    >
      <div className={cn('flex flex-col items-center', DensityTextGaps[density])}>
        {eyebrow}
        {title}
        {description}
      </div>
      {actions}
    </div>
    {isClosable ? (
      <UserMessageCloseButton
        aria-label={closeLabel}
        className={cn('absolute', VariantCloseOffsets[variant][density])}
        onClick={onClose}
      />
    ) : null}
  </>
);

const AlignmentParts: Record<UserMessageAlignment, FC<UserMessagePartsProps>> = {
  center: UserMessageStackParts,
  left: UserMessageRowParts,
};

const isTitlePart = (node: ReactNode): node is ReactElement<UserMessageTitleProps> =>
  isValidElement(node) && node.type === UserMessageTitle;

/**
 * Defines the container a responsive message measures its width against, in both placements.
 *
 * The container is an inline-size container even around a full view. Size containment would take
 * the message out of the view's minimum height, so a view squeezed by a sibling that cannot shrink
 * would collapse to its padding and the message would paint over that sibling.
 */
const ResponsiveContainer = '@container/user-message';

const AlignmentContainerLayouts: Record<UserMessageAlignment, null | string> = {
  center: 'flex justify-center',
  left: null,
};

interface UserMessageContainerProps {
  readonly alignment: UserMessageAlignment;
  readonly children: ReactNode;
  readonly isFullView: boolean;
  readonly isResponsive: boolean;
}

const UserMessageContainer: FC<UserMessageContainerProps> = ({
  alignment,
  children,
  isFullView,
  isResponsive,
}) => {
  if (isFullView) {
    return (
      <div
        className={cn(
          'flex h-full min-h-fit w-full grow items-center-safe justify-center-safe p-6',
          isResponsive ? ResponsiveContainer : null,
        )}
      >
        {children}
      </div>
    );
  }
  return isResponsive ? (
    <div className={cn(ResponsiveContainer, 'w-full', AlignmentContainerLayouts[alignment])}>
      {children}
    </div>
  ) : (
    children
  );
};

interface UserMessageFrameProps extends ComponentProps<'div'> {
  readonly alignment: UserMessageAlignment;
  readonly density: UserMessageDensity;
  readonly isTinted: boolean;
  readonly status?: `${Status}`;
  readonly variant: UserMessageVariant;
}

const UserMessageFrame: FC<UserMessageFrameProps> = ({
  alignment,
  className,
  density,
  isTinted,
  status,
  variant,
  ...props
}) => (
  <div
    role={status === undefined ? 'status' : StatusRoles[status]}
    {...props}
    className={cn(
      'relative w-full',
      AlignmentLayouts[alignment],
      DensityWidths[density],
      AlignmentGaps[alignment][density],
      VariantClassNames[variant][density],
      isTinted && status !== undefined ? VariantStatusSurfaces[variant]?.[status] : null,
      className,
    )}
  />
);

export const UserMessage: FC<UserMessageProps & UserMessageQueueProps> = ({
  actions,
  alignment = 'center',
  autoCloseDelay,
  children,
  className,
  closeLabel,
  density = 'responsive',
  eyebrow,
  icon,
  isClosable = false,
  isFullView = false,
  isIconCircled = true,
  isRaised,
  occurrence,
  onClose,
  queue,
  queueKey,
  queueLifetime,
  renderTitle,
  scope,
  status,
  title,
  tone = 'status',
  variant = 'card',
  ...props
}) => {
  const queued =
    queue === undefined
      ? null
      : { actions, children, closeLabel, icon, queue, queueKey, scope, status, title, tone };
  useQueuedUserMessage(queued, { isRaised, lifetime: queueLifetime, occurrence });
  const titleId = useId();
  const [closed, setClosed] = useState<null | { readonly occurrence: unknown }>(null);
  const isOpen = closed === null || !Object.is(closed.occurrence, occurrence);
  const titleSlot = slotNode(title, 'title', UserMessageTitle);
  const callerTitleId = isTitlePart(title) ? (title.props.id ?? titleId) : undefined;
  const labelledBy = isTitlePart(titleSlot) ? titleId : callerTitleId;
  const descriptionSlot = slotNode(children, 'description', UserMessageDescription);
  const isShown = queued === null && isOpen && (titleSlot !== null || descriptionSlot !== null);
  const isTinted = UserMessageToneTints[tone];

  const close = () => {
    setClosed({ occurrence });
    onClose?.();
  };

  const closeOnDelay = useEffectEvent(close);

  useEffect(() => {
    if (autoCloseDelay === undefined || !isShown) {
      return;
    }
    const timeout = setTimeout(() => closeOnDelay(), autoCloseDelay);
    return () => clearTimeout(timeout);
  }, [autoCloseDelay, isShown]);

  if (!isShown) {
    return null;
  }
  const Parts = AlignmentParts[alignment];
  return (
    <UserMessageProvider
      alignment={alignment}
      density={density}
      status={status}
      titleId={titleId}
      tone={tone}
    >
      <UserMessageContainer
        alignment={alignment}
        isFullView={isFullView}
        isResponsive={DensityResponsiveness[density]}
      >
        <UserMessageFrame
          aria-labelledby={labelledBy}
          {...props}
          alignment={alignment}
          className={className}
          density={density}
          isTinted={isTinted}
          status={status}
          variant={variant}
        >
          <Parts
            actions={slotAnyNode(actions, 'actions', UserMessageActions)}
            badge={
              (icon === undefined ? status !== undefined : iconRenders(icon)) ? (
                <UserMessageBadge icon={icon} isCircled={isIconCircled} status={status} />
              ) : null
            }
            closeLabel={closeLabel ?? 'Close'}
            density={density}
            description={descriptionSlot}
            eyebrow={eyebrow}
            isClosable={isClosable}
            onClose={close}
            title={
              isTitlePart(titleSlot) ? (
                <UserMessageTitle render={renderTitle}>{title}</UserMessageTitle>
              ) : (
                titleSlot
              )
            }
            variant={variant}
          />
        </UserMessageFrame>
      </UserMessageContainer>
    </UserMessageProvider>
  );
};
