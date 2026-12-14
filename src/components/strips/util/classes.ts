import type { StripLayoutState } from '../hooks';

import { cn } from '../../../lib';

import { StripContent, StripOrientation } from './layout';

interface StripListClassesOptions {
  readonly isWrapEnabled: boolean;
}

export const stripListClasses = (
  state: StripLayoutState,
  { isWrapEnabled }: StripListClassesOptions,
): string => {
  if (state.layout === null || state.fitting?.hasLayoutRules === true) {
    return 'flex-nowrap';
  }
  return cn({
    '[&_[data-strip-label]]:sr-only': state.layout.content === StripContent.Icons,
    'flex-col': state.layout.orientation === StripOrientation.Vertical,
    'flex-nowrap': !isWrapEnabled || state.layout.orientation === StripOrientation.Vertical,
    'flex-wrap': isWrapEnabled && state.layout.orientation === StripOrientation.Horizontal,
  });
};

export const isStripIconOnly = (state: StripLayoutState): boolean =>
  state.layout?.content === StripContent.Icons;
