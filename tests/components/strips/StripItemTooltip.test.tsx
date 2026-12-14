import type { FC } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import type { StripItemTooltipProps } from '../../../src/components/strips/StripItemTooltip';

import { TooltipProvider } from '../../../src/components/floating/TooltipProvider';
import { StripItemTooltip } from '../../../src/components/strips/StripItemTooltip';

const TestStripItemTooltip: FC<Omit<StripItemTooltipProps, 'children'>> = props => (
  <TooltipProvider>
    <StripItemTooltip {...props}>
      <button aria-label='Overview' type='button' />
    </StripItemTooltip>
  </TooltipProvider>
);

describe('StripItemTooltip', () => {
  beforeAll(() => {
    global.ResizeObserver = class {
      disconnect = vi.fn();
      observe = vi.fn();
      unobserve = vi.fn();
    };
  });

  it('shows the label of an icon-only item when it takes focus', () => {
    render(<TestStripItemTooltip isIconOnly label='Overview' />);
    fireEvent.focus(screen.getByRole('button', { name: 'Overview' }));
    expect(screen.getByRole('tooltip')).toHaveTextContent('Overview');
  });

  it.each<[string, Omit<StripItemTooltipProps, 'children'>]>([
    ['an item whose label shows', { isIconOnly: false, label: 'Overview' }],
    ['an icon-only item with no label', { isIconOnly: true }],
  ])('shows no tooltip for %s', (_label, props) => {
    render(<TestStripItemTooltip {...props} />);
    fireEvent.focus(screen.getByRole('button', { name: 'Overview' }));
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('renders without a provider of its own', () => {
    render(
      <StripItemTooltip isIconOnly label='Overview'>
        <button aria-label='Overview' type='button' />
      </StripItemTooltip>,
    );
    expect(screen.getByRole('button', { name: 'Overview' })).toBeInTheDocument();
  });
});
