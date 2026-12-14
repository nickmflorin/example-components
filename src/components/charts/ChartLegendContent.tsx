import type { ComponentProps, FC } from 'react';

import { ChartLegendContent as GeneratedChartLegendContent } from '../../shadcn/chart';

export interface ChartLegendContentProps extends Omit<
  ComponentProps<typeof GeneratedChartLegendContent>,
  'hideIcon'
> {
  /**
   * Whether the legend leaves out each series' configured icon.
   *
   * @default false
   */
  readonly isIconHidden?: boolean;
}

export const ChartLegendContent: FC<ChartLegendContentProps> = ({ isIconHidden, ...props }) => (
  <GeneratedChartLegendContent {...props} hideIcon={isIconHidden} />
);
