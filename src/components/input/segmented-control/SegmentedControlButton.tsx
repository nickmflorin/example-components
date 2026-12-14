import type { FC } from 'react';

import type { SegmentProps } from './types';

import { cn } from '../../../lib';
import { BaseButton } from '../../buttons/BaseButton';
import { StripItem } from '../../strips/StripItem';
import { StripItemTooltip } from '../../strips/StripItemTooltip';

import { useSegmentedControl } from './context';
import { useSegmentSurface } from './hooks/use-segment-surface';
import { SegmentLabel } from './SegmentLabel';

export type SegmentedControlButtonProps = SegmentProps;

export const SegmentedControlButton: FC<SegmentedControlButtonProps> = ({
  children,
  className,
  count,
  icon,
  isDisabled,
  isWidthStabilizationEnabled,
  label,
  style,
  value,
  ...props
}) => {
  const control = useSegmentedControl();
  const surface = useSegmentSurface({ className, count, isDisabled, label, style, value });
  const content =
    label === undefined ? (
      children
    ) : (
      <SegmentLabel
        count={count}
        icon={icon}
        isWidthStabilizationEnabled={isWidthStabilizationEnabled}
        label={label}
      />
    );
  return (
    <StripItemTooltip isIconOnly={control.isIconOnly} label={label}>
      <StripItem state={surface.state}>
        {surface.isWithheld ? (
          <span
            {...props}
            aria-disabled='true'
            aria-pressed={surface.isSelected}
            className={surface.className}
            role='button'
            style={surface.style}
          >
            {content}
          </span>
        ) : (
          <BaseButton
            {...props}
            aria-pressed={surface.isSelected}
            className={cn(surface.className, 'cursor-pointer')}
            isPressable
            onClick={() => control.onValueChange?.(value)}
            style={surface.style}
            type='button'
          >
            {content}
          </BaseButton>
        )}
      </StripItem>
    </StripItemTooltip>
  );
};
