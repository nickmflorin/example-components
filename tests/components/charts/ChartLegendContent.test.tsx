import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { ChartLegendContentProps } from '../../../src/components/charts/ChartLegendContent';

import { ChartLegendContent } from '../../../src/components/charts/ChartLegendContent';

const generatedProps = vi.hoisted(() => vi.fn<(props: object) => void>());

vi.mock('../../../src/shadcn/chart', () => ({
  ChartLegendContent: (props: object) => {
    generatedProps(props);
    return null;
  },
}));

describe('ChartLegendContent', () => {
  it.each<[string, ChartLegendContentProps, object]>([
    [
      'leaves the icon flag to the generated default when none is given',
      {},
      { hideIcon: undefined },
    ],
    ['forwards isIconHidden as hideIcon', { isIconHidden: true }, { hideIcon: true }],
  ])('%s', (_label, props, forwarded) => {
    render(<ChartLegendContent {...props} />);
    expect(generatedProps).toHaveBeenLastCalledWith(forwarded);
  });
});
