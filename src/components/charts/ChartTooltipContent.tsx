import type { ComponentProps, FC } from 'react';

import { ChartTooltipContent as GeneratedChartTooltipContent } from '../../shadcn/chart';

export interface ChartTooltipContentProps extends Omit<
  ComponentProps<typeof GeneratedChartTooltipContent>,
  'hideIndicator' | 'hideLabel'
> {
  /**
   * Whether the tooltip leaves out the color indicator beside each series.
   *
   * @default false
   */
  readonly isIndicatorHidden?: boolean;
  /**
   * Whether the tooltip leaves out its heading label.
   *
   * @default false
   */
  readonly isLabelHidden?: boolean;
}

export const ChartTooltipContent: FC<ChartTooltipContentProps> = ({
  isIndicatorHidden,
  isLabelHidden,
  ...props
}) => (
  <GeneratedChartTooltipContent
    {...props}
    hideIndicator={isIndicatorHidden}
    hideLabel={isLabelHidden}
  />
);
