import type { ComponentProps, FC } from 'react';

import type { TabIndicatorPlacement } from './geometry';

import { cn } from '../../../lib';
import { StripSelectedSurface } from '../../strips/StripSelectedSurface';

/**
 * Defines the transition the indicator travels under when it slides to a tab within its slide
 * distance.
 *
 * Only the axes that change are transitioned: animating the box wholesale makes the indicator
 * appear to inflate out of the previous tab rather than move across to the new one. The property
 * `height` is therefore absent and `top` is not: the rail wraps, so two tabs on different rows
 * differ in their vertical offset, and skipping the transition on that axis moves the indicator
 * down a row instantly while it is still sliding sideways.
 *
 * The reader's motion preference is honored here, behind `motion-safe:`, rather than in the hook
 * that decides the distance: the stylesheet is what the browser consults at first paint, before
 * hydration and the instant the system setting changes. The variant sits on every utility, not on
 * the property list alone, because `transition-property` defaults to `all`, so a duration left
 * ungated would transition every property for the reader who asked for none.
 */
const TabIndicatorSlideTransition = cn(
  'motion-safe:transition-[left,top,width] motion-safe:duration-[360ms]',
  'motion-safe:ease-(--ease-standard)',
);

export interface TabIndicatorProps extends Omit<
  ComponentProps<typeof StripSelectedSurface>,
  'style'
> {
  readonly placement: TabIndicatorPlacement;
}

export const TabIndicator: FC<TabIndicatorProps> = ({ className, placement, ...props }) => (
  <StripSelectedSurface
    {...props}
    className={cn(
      'pointer-events-none absolute box-border rounded-[7px] border',
      { [TabIndicatorSlideTransition]: placement.isSliding },
      className,
    )}
    data-slot='tab-indicator'
    role='presentation'
    style={{
      height: placement.height,
      left: placement.left,
      top: placement.top,
      width: placement.width,
    }}
  />
);
