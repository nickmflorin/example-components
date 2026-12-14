import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { ChartTooltipContentProps } from '../../../src/components/charts/ChartTooltipContent';

import { ChartTooltipContent } from '../../../src/components/charts/ChartTooltipContent';

const generatedProps = vi.hoisted(() => vi.fn<(props: object) => void>());

vi.mock('../../../src/shadcn/chart', () => ({
  ChartTooltipContent: (props: object) => {
    generatedProps(props);
    return null;
  },
}));

describe('ChartTooltipContent', () => {
  it.each<[string, ChartTooltipContentProps, object]>([
    [
      'leaves both flags to the generated defaults when neither is given',
      {},
      { hideIndicator: undefined, hideLabel: undefined },
    ],
    [
      'forwards isIndicatorHidden as hideIndicator',
      { isIndicatorHidden: true },
      { hideIndicator: true, hideLabel: undefined },
    ],
    [
      'forwards isLabelHidden as hideLabel',
      { isLabelHidden: true },
      { hideIndicator: undefined, hideLabel: true },
    ],
  ])('%s', (_label, props, forwarded) => {
    render(<ChartTooltipContent {...props} />);
    expect(generatedProps).toHaveBeenLastCalledWith(forwarded);
  });
});
