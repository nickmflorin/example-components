import type { ComponentPropsWithRef } from 'react';

import type { Popover as BasePopover } from '@base-ui/react/popover';

/**
 * Defines the side of its trigger, or of the anchor it is given, that a floating surface opens on.
 */
export enum FloatingSide {
  Bottom = 'bottom',
  Left = 'left',
  Right = 'right',
  Top = 'top',
}

/**
 * Defines where a floating surface lines up against its trigger, along the side it opens on.
 */
export enum FloatingAlign {
  Center = 'center',
  End = 'end',
  Start = 'start',
}

/**
 * Defines the widths a {@link FloatingSurface} can take, measured from the trigger that anchors it,
 * from its own content or as a fixed size.
 */
export enum FloatingWidth {
  Content = 'content',
  Lg = 'lg',
  Md = 'md',
  Sm = 'sm',
  Trigger = 'trigger',
}

/**
 * Describes the placement props a Base UI positioner takes, less the props of the element it
 * renders.
 *
 * Base UI exports no type for the placement props its floating components' positioners share, so
 * the popover positioner's props stand in for every one of them.
 */
export type FloatingPositionerPlacement = Omit<
  BasePopover.Positioner.Props,
  'render' | keyof ComponentPropsWithRef<'div'>
>;

/**
 * Defines where a floating surface opens relative to its trigger, or to the anchor it is given.
 */
export interface FloatingPlacement extends Omit<
  FloatingPositionerPlacement,
  'align' | 'disableAnchorTracking' | 'side' | 'sticky'
> {
  readonly align?: `${FloatingAlign}`;
  readonly isSticky?: boolean;
  readonly shouldDisableAnchorTracking?: boolean;
  readonly side?: `${FloatingSide}`;
}
