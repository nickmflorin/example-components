import type {
  UserMessageAlignments,
  UserMessageDensities,
  UserMessageTones,
  UserMessageVariants,
} from './constants';

export type UserMessageAlignment = (typeof UserMessageAlignments)[number];

export type UserMessageDensity = (typeof UserMessageDensities)[number];

export type UserMessageTone = (typeof UserMessageTones)[number];

export type UserMessageVariant = (typeof UserMessageVariants)[number];

/**
 * Defines the layout props every part of a {@link UserMessage} accepts, each of which overrides
 * what the message around the part hands down.
 */
export interface UserMessageLayoutProps {
  /**
   * The alignment the part is laid out for, or the enclosing message's when absent.
   */
  readonly alignment?: UserMessageAlignment;
  /**
   * The size the part is drawn at, or the enclosing message's when absent.
   */
  readonly density?: UserMessageDensity;
}
