import { createContext } from 'react';

/**
 * Defines the default time, in milliseconds, a pointer rests on a trigger before its tooltip opens.
 */
export const TooltipDelayDuration = 300;

/**
 * Defines the default window, in milliseconds, after a tooltip closes during which the next tooltip
 * opens with no delay.
 */
export const TooltipSkipDelayDuration = 300;

/**
 * Defines the delays a tooltip provider hands down to the tooltips beneath it.
 */
export interface TooltipSettings {
  readonly delayDuration: number;
  readonly skipDelayDuration: number;
}

/**
 * Defines the context carrying the nearest tooltip provider's delays, `null` outside every
 * provider.
 */
export const TooltipSettingsContext = createContext<null | TooltipSettings>(null);

const refusesNoOpen = (): false => false;

/**
 * Defines the context carrying the check a {@link TooltipTrigger} asks whether its tooltip may
 * open.
 */
export const TooltipOpenRefusalContext = createContext<() => boolean>(refusesNoOpen);
