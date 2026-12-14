import type { ComponentProps, ReactNode } from 'react';

import type { UserMessageQueueLifetimes, UserMessageQueueTriggerVariants } from './constants';
import type { Color, Status } from '../../../appearance/enums';
import type { Duration } from 'luxon';

export type UserMessageQueueLifetime = (typeof UserMessageQueueLifetimes)[number];

export type UserMessageQueueTriggerVariant = (typeof UserMessageQueueTriggerVariants)[number];

/**
 * Defines the props every control a {@link UserMessageQueueTrigger} draws accepts, whichever
 * variant it is.
 */
export interface UserMessageQueueControlProps extends Omit<ComponentProps<'button'>, 'color'> {
  readonly color?: `${Color}`;
  readonly count: number;
  /**
   * The count as the badge shows it, which stops at the trigger's limit and marks the overflow with
   * a trailing plus.
   */
  readonly countBadge: string;
  /**
   * The count in words, as the pill shows it, stopped at the same limit.
   */
  readonly countLabel: string;
  /**
   * The status of the most severe message the queue lists, which sets the control's glyph and tone,
   * or a neutral control where none of them has one.
   */
  readonly status?: `${Status}`;
  /**
   * The value whose change replays the glyph's wiggle, moved only when a new occurrence begins.
   */
  readonly wiggleKey: number;
}

/**
 * Defines the copy a queue's trigger and its list are drawn with, which the application supplies in
 * the reader's language.
 */
export interface UserMessageQueueLabels {
  /**
   * The accessible name of the button that closes the list.
   */
  readonly close: string;
  /**
   * The count the pill shows and the live region announces, for a queue listing the given number of
   * messages.
   */
  readonly count: (count: number) => string;
  /**
   * The count the pill shows for a queue listing no messages, drawn only where the trigger stays
   * present with nothing to list.
   */
  readonly countNone: string;
  /**
   * The count the pill shows for a queue listing more messages than the given limit, such as "5+
   * issues".
   */
  readonly countOver: (limit: number) => string;
  /**
   * The accessible name of a message's dismiss button, where the message names none of its own.
   */
  readonly dismiss: string;
  readonly dismissAll: ReactNode;
  /**
   * The sentence beneath {@link UserMessageQueueLabels.emptyTitle} in a list with no messages.
   */
  readonly emptyDescription: ReactNode;
  /**
   * The title of the message a list with no messages shows in their place.
   */
  readonly emptyTitle: ReactNode;
  readonly heading: ReactNode;
  /**
   * The time elapsed since a message's occurrence began, as the list shows it beside the message.
   */
  readonly raisedAgo: (elapsed: Duration) => ReactNode;
  /**
   * The accessible name of the trigger, built from the count as the trigger shows it and the status
   * of the most severe message the queue lists.
   *
   * WCAG 2.5.3 requires a control's accessible name to contain its visible text, so the name starts
   * from the capped count on screen rather than the full one.
   */
  readonly trigger: (countLabel: string, status: `${Status}` | undefined) => string;
}

/**
 * Defines the registry an application augments to name the queues its messages are sent to.
 *
 * The {@link UserMessage} component is not generic, so a queue name cannot arrive as a type
 * argument at each call site. An application merges a `queues` member into this interface once,
 * and every queue prop, hook and trigger in the package then accepts only the names it lists.
 *
 * @example
 * declare module 'example-components/components/feedback' {
 *   interface UserMessageQueueRegistry {
 *     readonly queues: MessageQueue;
 *   }
 * }
 */
export interface UserMessageQueueRegistry {}

/**
 * Resolves the name of a queue a message can be sent to: the names an application registered
 * through {@link UserMessageQueueRegistry}, or any string where none did.
 */
export type UserMessageQueueName = UserMessageQueueRegistry extends {
  readonly queues: infer Q extends string;
}
  ? Q
  : string;

/**
 * Defines the props that send a {@link UserMessage} to a queue in place of rendering it where it is
 * written.
 */
export type UserMessageQueueProps =
  | {
      /**
       * Whether the condition the message reports still holds.
       *
       * Lowering the flag while the component stays mounted is how a message lasting until it is
       * resolved is cleared on the page that raised it, since unmounting that component leaves such
       * a message listed.
       *
       * @default true
       */
      readonly isRaised?: boolean;
      /**
       * The queue, or queues, whose triggers list the message while it is mounted.
       */
      readonly queue: readonly UserMessageQueueName[] | UserMessageQueueName;
      /**
       * The identity the message is listed under, shared by every component raising the same
       * condition so that they hold one entry between them.
       */
      readonly queueKey: string;
      /**
       * The rule for how long the message stays listed once the component rendering it unmounts.
       *
       * @default 'mounted'
       */
      readonly queueLifetime?: UserMessageQueueLifetime;
    }
  | {
      readonly isRaised?: never;
      readonly queue?: never;
      readonly queueKey?: never;
      readonly queueLifetime?: never;
    };
