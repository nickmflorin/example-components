import type { FC } from 'react';

import type { IconSource } from '../../../lib/icons';

import { Icon } from '../../icons/Icon';
import { StripCount } from '../../strips/StripCount';

export interface SegmentLabelProps {
  /**
   * The number of records the segment would list, drawn beside its label. A segment whose count
   * could not be read leaves it out rather than drawing an empty slot beside the label.
   */
  readonly count?: number;
  /**
   * The mark drawn before the label, for a choice a reader also meets somewhere else.
   */
  readonly icon?: IconSource;
  /**
   * Whether the segment holds the width of its widest state: the label at the weight a selected
   * segment wears, beside a two-digit count.
   *
   * @default false
   */
  readonly isWidthStabilizationEnabled?: boolean;
  readonly label: string;
}

export const SegmentLabel: FC<SegmentLabelProps> = ({
  count,
  icon,
  isWidthStabilizationEnabled = false,
  label,
}) => (
  <span className='inline-flex items-center gap-2 font-semibold leading-none'>
    {icon === undefined ? null : <Icon aria-hidden className='size-[12px]' icon={icon} />}
    <span className='inline-flex items-center gap-1.5' data-strip-label>
      <span>{label}</span>
      {count === undefined ? null : (
        <>
          {' '}
          <StripCount count={count} isWidthStabilizationEnabled={isWidthStabilizationEnabled} />
        </>
      )}
    </span>
  </span>
);
