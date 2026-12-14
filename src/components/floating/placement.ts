import type { FloatingSurfaceProps } from './FloatingSurface';
import type { FloatingPlacement, FloatingPositionerPlacement } from './types';

import { FloatingAlign, FloatingSide } from './types';

export interface FloatingPanelProps extends FloatingPlacement, FloatingSurfaceProps {}

/**
 * Defines a floating panel's props divided between the positioner that places it and the surface
 * that renders it.
 */
export interface FloatingPanelParts {
  readonly placement: FloatingPositionerPlacement;
  readonly surface: FloatingSurfaceProps;
}

/**
 * Splits a floating panel's props into the placement its Base UI positioner takes and the props
 * its surface renders with.
 */
export const floatingPanelPartsOf = ({
  align = FloatingAlign.Start,
  alignOffset,
  anchor,
  arrowPadding,
  collisionAvoidance,
  collisionBoundary,
  collisionPadding,
  isSticky,
  positionMethod,
  shouldDisableAnchorTracking,
  side = FloatingSide.Bottom,
  sideOffset = 6,
  ...surface
}: FloatingPanelProps): FloatingPanelParts => ({
  placement: {
    align,
    alignOffset,
    anchor,
    arrowPadding,
    collisionAvoidance,
    collisionBoundary,
    collisionPadding,
    disableAnchorTracking: shouldDisableAnchorTracking,
    positionMethod,
    side,
    sideOffset,
    sticky: isSticky,
  },
  surface,
});
