import type { FC, ReactElement } from 'react';

import { Slot } from '@radix-ui/react-slot';

import { sharedTooltipTriggerAttributes } from '../floating/shared-tooltip-trigger-attributes';

export interface StripItemTooltipProps {
  readonly children: ReactElement;
  readonly isIconOnly: boolean;
  readonly label?: string;
}

export const StripItemTooltip: FC<StripItemTooltipProps> = ({ children, isIconOnly, label }) => (
  <Slot {...sharedTooltipTriggerAttributes(isIconOnly ? (label ?? null) : null)}>{children}</Slot>
);
