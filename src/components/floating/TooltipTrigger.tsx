import type { ComponentProps, FC } from 'react';
import { use } from 'react';

/* eslint-disable-next-line no-restricted-imports -- the floating group's re-export is what the
   restriction routes every other import of the generated tooltip through. */
import { TooltipTrigger as GeneratedTooltipTrigger } from '../../shadcn/tooltip';

import { TooltipOpenRefusalContext } from './tooltip-settings';

export type TooltipTriggerProps = ComponentProps<typeof GeneratedTooltipTrigger>;

export const TooltipTrigger: FC<TooltipTriggerProps> = ({ onFocus, onPointerMove, ...props }) => {
  const refusesOpen = use(TooltipOpenRefusalContext);
  return (
    <GeneratedTooltipTrigger
      {...props}
      onFocus={event => {
        onFocus?.(event);
        if (refusesOpen()) {
          event.preventDefault();
        }
      }}
      onPointerMove={event => {
        onPointerMove?.(event);
        if (refusesOpen()) {
          event.preventDefault();
        }
      }}
    />
  );
};
