import type { ComponentProps, FC } from 'react';
import { use } from 'react';

/* eslint-disable-next-line no-restricted-imports -- the floating group's re-export is what the
   restriction routes every other import of the generated tooltip through. */
import { TooltipProvider as GeneratedTooltipProvider } from '../../shadcn/tooltip';

import { SharedTooltip } from './SharedTooltip';
import {
  TooltipDelayDuration,
  TooltipSettingsContext,
  TooltipSkipDelayDuration,
} from './tooltip-settings';

export type TooltipProviderProps = ComponentProps<typeof GeneratedTooltipProvider>;

export const TooltipProvider: FC<TooltipProviderProps> = ({
  children,
  delayDuration = TooltipDelayDuration,
  skipDelayDuration = TooltipSkipDelayDuration,
  ...props
}) => {
  const outerSettings = use(TooltipSettingsContext);
  return (
    <GeneratedTooltipProvider
      {...props}
      delayDuration={delayDuration}
      skipDelayDuration={skipDelayDuration}
    >
      <TooltipSettingsContext value={{ delayDuration, skipDelayDuration }}>
        {children}
        {outerSettings === null ? (
          <SharedTooltip delayDuration={delayDuration} skipDelayDuration={skipDelayDuration} />
        ) : null}
      </TooltipSettingsContext>
    </GeneratedTooltipProvider>
  );
};
