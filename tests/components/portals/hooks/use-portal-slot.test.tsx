import type { FC } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { PortalSlot, PortalSlotsProvider, usePortalSlot } from '../../../../src/components/portals';

const TestProbe: FC = () => (
  <span data-testid='probe'>{usePortalSlot('rail')?.dataset.label ?? 'none'}</span>
);

interface TestProbeWithSlotProps {
  readonly hasSlot: boolean;
}

const TestProbeWithSlot: FC<TestProbeWithSlotProps> = ({ hasSlot }) => (
  <PortalSlotsProvider>
    <TestProbe />
    {hasSlot ? <PortalSlot data-label='rail-element' name='rail' /> : null}
  </PortalSlotsProvider>
);

describe('usePortalSlot', () => {
  it('returns null before the slot mounts and the element after', () => {
    const { rerender } = render(<TestProbeWithSlot hasSlot={false} />);
    expect(screen.getByTestId('probe')).toHaveTextContent('none');

    rerender(<TestProbeWithSlot hasSlot />);
    expect(screen.getByTestId('probe')).toHaveTextContent('rail-element');
  });

  it('throws outside a provider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() => render(<TestProbe />)).toThrow(/portal slots provider/);

    spy.mockRestore();
  });
});
