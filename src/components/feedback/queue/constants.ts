/**
 * Defines how long a message rendered with a queue stays listed: while the component rendering it
 * is mounted, for a message about something on the page that raised it, or until it is dismissed or
 * resolved, for one that stands on its own once the reader has moved on.
 */
export const UserMessageQueueLifetimes = ['mounted', 'until-resolved'] as const;

/**
 * Defines the controls a {@link UserMessageQueueTrigger} can draw: a pill carrying the count, for a
 * queue shown beside a section's heading, and an icon button with a count badge, for one in the
 * application's header.
 */
export const UserMessageQueueTriggerVariants = ['icon', 'pill'] as const;
