import type { FC, ReactElement } from 'react';
import { useId } from 'react';

import { Slot } from '@radix-ui/react-slot';

import type { SharedTooltipTriggerAttributesOptions } from './shared-tooltip-trigger-attributes';

import { sharedTooltipTriggerAttributes } from './shared-tooltip-trigger-attributes';

export interface SharedTooltipTriggerProps extends SharedTooltipTriggerAttributesOptions {
  readonly children: ReactElement;
  readonly isDescription?: boolean;
  readonly isDisabled?: boolean;
  readonly label: string;
}

export const SharedTooltipTrigger: FC<SharedTooltipTriggerProps> = ({
  align,
  children,
  isDescription = false,
  isDisabled = false,
  label,
  side,
}) => {
  const descriptionId = useId();
  const isDescribing = isDescription && !isDisabled;
  return (
    <>
      <Slot
        aria-describedby={isDescribing ? descriptionId : undefined}
        {...sharedTooltipTriggerAttributes(isDisabled ? null : label, { align, side })}
      >
        {children}
      </Slot>
      {isDescribing ? (
        <span hidden id={descriptionId}>
          {label}
        </span>
      ) : null}
    </>
  );
};
