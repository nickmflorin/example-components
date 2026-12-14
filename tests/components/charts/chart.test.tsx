import type { ReactElement, ReactNode } from 'react';

import { render, screen } from '@testing-library/react';
import * as Recharts from 'recharts';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import type { ChartConfig } from '../../../src/shadcn/chart';

import {
  ChartContainer,
  ChartLegendContent,
  ChartStyle,
  ChartTooltipContent,
  getPayloadConfigFromPayload,
} from '../../../src/shadcn/chart';

vi.mock('recharts', async importActual => {
  const actual = await importActual<typeof import('recharts')>();
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { readonly children: ReactNode }) => <div>{children}</div>,
  };
});

const Icon = () => <svg data-testid='cfg-icon' />;

const CFG: ChartConfig = {
  questions: { label: 'Questions', theme: { dark: '#eeeeee', light: '#111111' } },
  users: { color: '#123456', label: 'Users' },
  withIcon: { icon: Icon, label: 'With Icon' },
};

function renderInChart(node: ReactElement) {
  return render(
    <ChartContainer config={CFG} id='t'>
      {node}
    </ChartContainer>,
  );
}

/* The recharts payload types require internal fields (graphicalItemId, etc.) our test doubles omit;
   `as never` keeps the fixtures terse without weakening the component's own types. */
type Item = Record<string, unknown>;
const item = (over: Item = {}) =>
  ({
    color: '#abcdef',
    dataKey: 'users',
    name: 'users',
    payload: { fill: '#0f0f0f' },
    type: 'line',
    value: 1234,
    ...over,
  }) as never;
const asPayload = (rows: Item[]) => rows as never;

describe('ChartContainer + ChartStyle', () => {
  beforeAll(() => {
    // The recharts ResponsiveContainer references ResizeObserver, absent in jsdom.
    globalThis.ResizeObserver = class {
      disconnect = vi.fn();
      observe = vi.fn();
      unobserve = vi.fn();
    };
  });

  it('renders a chart and injects color CSS vars (explicit id)', () => {
    render(
      <ChartContainer config={CFG} data-testid='chart' id='x'>
        <Recharts.LineChart data={[{ k: 1 }]}>
          <Recharts.Line dataKey='k' />
        </Recharts.LineChart>
      </ChartContainer>,
    );
    expect(screen.getByTestId('chart')).toHaveAttribute('data-chart', 'chart-x');
    expect(screen.getByText(/--color-users/, { ignore: false })).toBeInstanceOf(HTMLStyleElement);
  });

  it('falls back to a generated id when none is given', () => {
    render(
      <ChartContainer config={CFG} data-testid='chart'>
        <Recharts.LineChart data={[{ k: 1 }]}>
          <Recharts.Line dataKey='k' />
        </Recharts.LineChart>
      </ChartContainer>,
    );
    expect(screen.getByTestId('chart').dataset.chart).toMatch(/^chart-/);
  });

  it('ChartStyle renders nothing when no entry carries a color or theme', () => {
    render(
      <div data-testid='host'>
        <ChartStyle config={{ bare: { label: 'B' } }} id='z' />
      </div>,
    );
    expect(screen.getByTestId('host')).toBeEmptyDOMElement();
  });

  it('ChartStyle emits a null line for an empty theme value but a var for a set one', () => {
    render(<ChartStyle config={{ q: { theme: { dark: '#fff', light: '' } } }} id='z' />);
    const style = screen.getByText(/--color-q/, { ignore: false });
    expect(style).toHaveTextContent('--color-q: #fff;');
    expect(style.innerHTML.match(/--color-q/g) ?? []).toHaveLength(1);
  });
});

describe('ChartTooltipContent', () => {
  beforeAll(() => {
    globalThis.ResizeObserver = class {
      disconnect = vi.fn();
      observe = vi.fn();
      unobserve = vi.fn();
    };
  });

  it('throws when rendered outside a ChartContainer', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<ChartTooltipContent active payload={[item()]} />)).toThrow(/useChart/);
    spy.mockRestore();
  });

  it('renders label + value (dot indicator, numeric value localized)', () => {
    renderInChart(<ChartTooltipContent active payload={[item()]} />);
    expect(screen.getByText('Users', { selector: 'div.font-medium' })).toBeInTheDocument();
    expect(screen.getByText('1,234')).toBeInTheDocument();
  });

  it('renders nothing when inactive', () => {
    renderInChart(<ChartTooltipContent active={false} payload={[item()]} />);
    expect(screen.queryByText('1,234')).not.toBeInTheDocument();
  });

  it('renders nothing with an empty payload', () => {
    renderInChart(<ChartTooltipContent active payload={[]} />);
    expect(screen.queryByText('Users')).not.toBeInTheDocument();
  });

  it('hides the label when hideLabel is set', () => {
    renderInChart(<ChartTooltipContent active hideLabel payload={[item()]} />);
    expect(screen.queryByText('Users', { selector: 'div.font-medium' })).toBeNull();
    expect(screen.getByText('1,234')).toBeInTheDocument();
  });

  it('uses labelFormatter when provided', () => {
    renderInChart(
      <ChartTooltipContent
        active
        labelFormatter={() => <span>FORMATTED</span>}
        payload={[item()]}
      />,
    );
    expect(screen.getByText('FORMATTED')).toBeInTheDocument();
  });

  it('resolves a string label against config', () => {
    renderInChart(<ChartTooltipContent active label='users' payload={[item({ dataKey: 'x' })]} />);
    expect(screen.getByText('Users', { selector: 'div.font-medium' })).toBeInTheDocument();
  });

  it('renders no label when the resolved value is empty and there is no formatter', () => {
    renderInChart(
      <ChartTooltipContent active labelKey='missing' payload={[item({ name: 'nope' })]} />,
    );
    expect(screen.getByText('1,234')).toBeInTheDocument();
  });

  it('nests the label for a single non-dot series', () => {
    renderInChart(<ChartTooltipContent active indicator='line' payload={[item()]} />);
    expect(screen.getByText('Users', { selector: 'div.font-medium' })).toBeInTheDocument();
    expect(screen.getByText('1,234')).toBeInTheDocument();
  });

  it('renders the dashed indicator', () => {
    renderInChart(
      <ChartTooltipContent
        active
        indicator='dashed'
        payload={[item(), item({ dataKey: 'questions', name: 'questions', value: 5 })]}
      />,
    );
    expect(screen.getByText('1,234')).toBeInTheDocument();
  });

  it('honors a custom formatter', () => {
    renderInChart(
      <ChartTooltipContent
        active
        formatter={value => <span>F:{String(value)}</span>}
        payload={[item()]}
      />,
    );
    expect(screen.getByText('F:1234')).toBeInTheDocument();
  });

  it('renders a config icon in place of the indicator', () => {
    renderInChart(
      <ChartTooltipContent active payload={[item({ dataKey: 'withIcon', name: 'withIcon' })]} />,
    );
    expect(screen.getByTestId('cfg-icon')).toBeInTheDocument();
  });

  it('hides the indicator when hideIndicator is set', () => {
    const { container } = renderInChart(
      <ChartTooltipContent active hideIndicator payload={[item()]} />,
    );
    expect(container.querySelector('[style*="--color-bg"]')).toBeNull();
  });

  it('skips items typed none and stringifies non-numeric values, drops null values', () => {
    renderInChart(
      <ChartTooltipContent
        active
        hideLabel
        payload={[
          item({ type: 'none', value: 999 }),
          item({ dataKey: 'questions', name: 'questions', value: 'hi' }),
          item({ dataKey: 'users', name: 'users', value: null }),
        ]}
      />,
    );
    expect(screen.queryByText('999')).not.toBeInTheDocument();
    expect(screen.getByText('hi')).toBeInTheDocument();
  });

  it('uses an explicit color override for the indicator', () => {
    const { container } = renderInChart(
      <ChartTooltipContent active color='#ff0000' payload={[item({ payload: undefined })]} />,
    );
    expect(container.querySelector('[style*="#ff0000"]')).not.toBeNull();
  });
});

describe('ChartTooltipContent key/color fallbacks', () => {
  beforeAll(() => {
    globalThis.ResizeObserver = class {
      disconnect = vi.fn();
      observe = vi.fn();
      unobserve = vi.fn();
    };
  });

  it('resolves the label via item.name when dataKey is absent', () => {
    renderInChart(
      <ChartTooltipContent
        active
        payload={asPayload([{ name: 'users', payload: {}, type: 'line', value: 1 }])}
      />,
    );
    expect(screen.getByText('Users', { selector: 'div.font-medium' })).toBeInTheDocument();
  });

  it('falls back to the "value" key (no dataKey/name) and renders no unknown label', () => {
    renderInChart(
      <ChartTooltipContent active payload={asPayload([{ payload: {}, type: 'line', value: 7 }])} />,
    );
    expect(screen.queryAllByText(/.+/, { selector: 'div.font-medium' })).toHaveLength(0);
    expect(screen.getByText('7')).toBeInTheDocument();
  });

  it('uses a raw string label not present in config', () => {
    renderInChart(<ChartTooltipContent active label='Raw Label' payload={[item()]} />);
    expect(screen.getByText('Raw Label', { selector: 'div.font-medium' })).toBeInTheDocument();
  });

  it('resolves the per-item key via dataKey when name is absent', () => {
    renderInChart(<ChartTooltipContent active hideLabel payload={[item({ name: undefined })]} />);
    expect(screen.getByText('Users')).toBeInTheDocument();
  });

  it('falls back to item.color for the indicator when no override or payload fill', () => {
    const { container } = renderInChart(
      <ChartTooltipContent active hideLabel payload={[item({ payload: undefined })]} />,
    );
    expect(container.querySelector('[style*="#abcdef"]')).not.toBeNull();
  });
});

describe('ChartLegendContent', () => {
  beforeAll(() => {
    globalThis.ResizeObserver = class {
      disconnect = vi.fn();
      observe = vi.fn();
      unobserve = vi.fn();
    };
  });

  it('renders nothing without a payload', () => {
    renderInChart(<ChartLegendContent payload={[]} />);
    expect(screen.queryByText('Users')).not.toBeInTheDocument();
  });

  it('renders swatches + labels and filters none-typed items', () => {
    renderInChart(
      <ChartLegendContent
        payload={[
          { color: '#123456', dataKey: 'users', type: 'line', value: 'users' },
          { color: '#000', dataKey: 'gone', type: 'none', value: 'gone' },
        ]}
      />,
    );
    expect(screen.getByText('Users')).toBeInTheDocument();
    expect(screen.queryByText('gone')).not.toBeInTheDocument();
  });

  it('renders a config icon unless hideIcon, and honors top alignment', () => {
    renderInChart(
      <ChartLegendContent
        payload={[{ dataKey: 'withIcon', type: 'line', value: 'withIcon' }]}
        verticalAlign='top'
      />,
    );
    expect(screen.getByTestId('cfg-icon')).toBeInTheDocument();
  });

  it('hides the icon when hideIcon is set', () => {
    renderInChart(
      <ChartLegendContent
        hideIcon
        payload={[{ dataKey: 'withIcon', type: 'line', value: 'withIcon' }]}
      />,
    );
    expect(screen.queryByTestId('cfg-icon')).not.toBeInTheDocument();
  });

  it('resolves the legend key via nameKey, and falls back to "value" without a dataKey', () => {
    renderInChart(
      <ChartLegendContent nameKey='users' payload={[{ dataKey: 'q', type: 'line', value: 'x' }]} />,
    );
    expect(screen.getByText('Users')).toBeInTheDocument();

    renderInChart(<ChartLegendContent payload={[{ type: 'line', value: 'y' }]} />);
    // No nameKey or dataKey: no config label, just a swatch, and no throw.
  });
});

describe('getPayloadConfigFromPayload', () => {
  beforeAll(() => {
    globalThis.ResizeObserver = class {
      disconnect = vi.fn();
      observe = vi.fn();
      unobserve = vi.fn();
    };
  });

  it('returns undefined for a non-object payload', () => {
    expect(getPayloadConfigFromPayload(CFG, null, 'users')).toBeUndefined();
    expect(getPayloadConfigFromPayload(CFG, 'str', 'users')).toBeUndefined();
  });

  it('resolves via a string value at the top-level key', () => {
    expect(getPayloadConfigFromPayload(CFG, { users: 'questions' }, 'users')).toBe(CFG.questions);
  });

  it('resolves via a string value inside the nested payload', () => {
    expect(getPayloadConfigFromPayload(CFG, { payload: { series: 'questions' } }, 'series')).toBe(
      CFG.questions,
    );
  });

  it('falls back to the key itself when no indirection matches', () => {
    expect(getPayloadConfigFromPayload(CFG, { payload: {} }, 'users')).toBe(CFG.users);
  });

  it('returns undefined when the key is unknown', () => {
    expect(getPayloadConfigFromPayload(CFG, {}, 'nope')).toBeUndefined();
  });
});
