import type { Popper } from 'radix-ui/internal';

import { TooltipTriggerAttribute } from './tooltip-controller';

/**
 * Defines the side of its trigger a tooltip opens on.
 */
export type TooltipSide = (typeof Popper.SIDE_OPTIONS)[number];

/**
 * Defines where a tooltip lines up along the side of its trigger it opens on.
 */
export type TooltipAlign = (typeof Popper.ALIGN_OPTIONS)[number];

/**
 * Defines where a label tooltip sits against its trigger.
 */
export interface SharedTooltipTriggerAttributesOptions {
  readonly align?: TooltipAlign;
  readonly side?: TooltipSide;
}

/**
 * Builds the attributes that give a trigger a label tooltip, or that give it none where the label
 * is `null`.
 */
export const sharedTooltipTriggerAttributes = (
  label: null | string,
  { align, side }: SharedTooltipTriggerAttributesOptions = {},
) => ({
  [TooltipTriggerAttribute.align]: align,
  [TooltipTriggerAttribute.label]: label ?? undefined,
  [TooltipTriggerAttribute.side]: side,
});
