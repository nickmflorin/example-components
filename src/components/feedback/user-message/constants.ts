import type { UserMessageDensity, UserMessageTone } from './types';

import { cn } from '../../../lib';

/**
 * Defines the type size and line height a message's title is set in at each size, which the boxes
 * holding its icon and its close button beside the title are measured in as well.
 */
export const UserMessageTitleMetrics: Record<UserMessageDensity, string> = {
  lg: 'text-lg leading-tight',
  md: 'text-base leading-snug',
  responsive: cn(
    'text-sm leading-snug user-message-md:text-base',
    'user-message-lg:text-lg user-message-lg:leading-tight',
  ),
  sm: 'text-sm leading-snug',
};

/**
 * Defines the alignments a {@link UserMessage} can take: a centred stack with the badge above the
 * text, for a message that is the focus of its region, and a left-aligned row with the badge beside
 * the text, for one sharing its region with other content.
 */
export const UserMessageAlignments = ['center', 'left'] as const;

/**
 * Defines the sizes a {@link UserMessage} can be drawn at, each of which sets its padding, its
 * type, the spacing between its parts, and the size of its badge and its buttons.
 *
 * The `responsive` density holds none of them: it steps between the three with the size of the box
 * the message sits in.
 */
export const UserMessageDensities = ['sm', 'md', 'lg', 'responsive'] as const;

/**
 * Defines the surfaces a {@link UserMessage} can be drawn on: a bordered card for a message raised
 * over other content, and a ghost for one standing in for content a region cannot show.
 */
export const UserMessageVariants = ['card', 'ghost'] as const;

/**
 * Defines how far a {@link UserMessage}'s status colours it: its badge, title, border and
 * background, or none of them, leaving the status to choose only the glyph and the announcement.
 */
export const UserMessageTones = ['neutral', 'status'] as const;

/**
 * Defines whether each tone lets the status colour a message's badge, title and surface.
 */
export const UserMessageToneTints: Record<UserMessageTone, boolean> = {
  neutral: false,
  status: true,
};
