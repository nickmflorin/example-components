import type { FC } from 'react';

import type { SegmentProps } from './types';
import type { LinkDestination } from '../../buttons/types/links';

import { BaseButton } from '../../buttons/BaseButton';
import { Link } from '../../buttons/Link';
import { StripItem } from '../../strips/StripItem';
import { StripItemTooltip } from '../../strips/StripItemTooltip';

import { useSegmentedControl } from './context';
import { useSegmentSurface } from './hooks/use-segment-surface';
import { SegmentLabel } from './SegmentLabel';

export type SegmentedControlLinkProps = SegmentProps & {
  /**
   * Whether the navigation keeps the reader's scroll position.
   *
   * @default false
   */
  readonly shouldPreserveScroll?: boolean;
  readonly to: LinkDestination;
};

/**
 * Renders a segment that navigates to the choice it stands for.
 *
 * The choice is URL state, so it survives a reload and a shared link, and the server applies it
 * before the page has hydrated.
 *
 * A withheld segment renders as a span rather than a link, because an anchor is still followed from
 * the keyboard whatever `aria-disabled` says about it.
 */
export const SegmentedControlLink: FC<SegmentedControlLinkProps> = ({
  children,
  className,
  count,
  icon,
  isDisabled,
  isWidthStabilizationEnabled,
  label,
  shouldPreserveScroll = false,
  style,
  to,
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
            aria-current={surface.isSelected ? 'true' : undefined}
            aria-disabled='true'
            className={surface.className}
            role='link'
            style={surface.style}
          >
            {content}
          </span>
        ) : (
          <BaseButton
            {...props}
            aria-current={surface.isSelected ? 'true' : undefined}
            asChild
            className={surface.className}
            isPressable
            style={surface.style}
          >
            <Link shouldPreserveScroll={shouldPreserveScroll} to={to}>
              {content}
            </Link>
          </BaseButton>
        )}
      </StripItem>
    </StripItemTooltip>
  );
};
