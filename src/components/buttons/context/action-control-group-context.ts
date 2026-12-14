import { createContext, use } from 'react';

/**
 * Defines the state a group shares with the action controls inside it.
 */
export interface ActionControlGroupState {
  readonly isExpanded: boolean;
}

/**
 * Defines the context through which an action control group shares its state with the controls
 * inside it.
 */
export const ActionControlGroupContext = createContext<ActionControlGroupState | null>(null);

/**
 * Reads the state of the action control group around the caller, or null outside one.
 */
export const useActionControlGroup = (): ActionControlGroupState | null =>
  use(ActionControlGroupContext);
