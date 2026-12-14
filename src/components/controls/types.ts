import type { ReactNode } from 'react';

export type ActionObject = {
  readonly content: ReactNode;
  readonly isVisible?: boolean;
};

export type Action = ActionObject | ReactNode;

export const isActionObject = (entry: Action | ReactNode): entry is ActionObject =>
  typeof entry === 'object' && entry !== null && 'content' in entry;

/**
 * Defines a collection of {@link Action} items or a single {@link ReactNode} that can be rendered
 * by a {@link Controls} component.
 */
export type Actions = ReactNode | readonly (Action | ReactNode)[];

export const isActionsArray = (entry: Actions): entry is readonly (Action | ReactNode)[] =>
  Array.isArray(entry);
