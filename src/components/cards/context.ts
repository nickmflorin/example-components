import type { RefObject } from 'react';
import { createContext } from 'react';

/**
 * Defines the card values that stay fixed while the card is open or closed: the ids of its content
 * region and its title, whether it can collapse, and the refs of its root element and its collapse
 * button.
 */
export interface CardSettingsValue {
  readonly contentId: string;
  readonly isCollapsible: boolean;
  readonly rootRef: RefObject<HTMLElement | null>;
  readonly titleId: string;
  readonly triggerRef: RefObject<HTMLButtonElement | null>;
}

/**
 * Defines the card values that change as it opens and closes: whether it is open, and the setter
 * and toggle that change it.
 */
export interface CardStateValue {
  readonly isOpen: boolean;
  readonly setIsOpen: (isOpen: boolean) => void;
  readonly toggle: () => void;
}

/**
 * Defines everything a part reads from its card: the {@link CardSettingsValue} and the
 * {@link CardStateValue} together.
 */
export type CardContextValue = CardSettingsValue & CardStateValue;

/**
 * Defines the context that carries the {@link CardSettingsValue}, which is `null` outside a card.
 */
export const CardSettingsContext = createContext<CardSettingsValue | null>(null);

/**
 * Defines the context that carries the {@link CardStateValue}, which is `null` outside a card.
 */
export const CardStateContext = createContext<CardStateValue | null>(null);
