import type { FC } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { PortalSlot, PortalSlotsProvider, usePortalSlot } from '../../../src/components/portals';

interface TestProbeProps {
  readonly name: string;
}

const TestProbe: FC<TestProbeProps> = ({ name }) => (
  <span data-testid={`probe-${name}`}>{usePortalSlot(name)?.dataset.label ?? 'none'}</span>
);

interface TestSlotsProps {
  readonly first?: string;
  readonly second?: string;
}

const TestSlots: FC<TestSlotsProps> = ({ first, second }) => (
  <PortalSlotsProvider>
    <TestProbe name='a' />
    <TestProbe name='b' />
    {first === undefined ? null : <PortalSlot data-label='first' name={first} />}
    {second === undefined ? null : <PortalSlot data-label='second' name={second} />}
  </PortalSlotsProvider>
);

describe('PortalSlot', () => {
  it('registers its element on mount and unregisters it on unmount', () => {
    const { rerender } = render(<TestSlots first='a' />);
    expect(screen.getByTestId('probe-a')).toHaveTextContent('first');

    rerender(<TestSlots />);
    expect(screen.getByTestId('probe-a')).toHaveTextContent('none');
  });

  it('re-registers under the new name when its name changes', () => {
    const { rerender } = render(<TestSlots first='a' />);

    rerender(<TestSlots first='b' />);
    expect(screen.getByTestId('probe-a')).toHaveTextContent('none');
    expect(screen.getByTestId('probe-b')).toHaveTextContent('first');
  });

  it('forwards div props to its element', () => {
    render(
      <PortalSlotsProvider>
        <PortalSlot className='rail-slot' data-testid='slot' name='a' />
      </PortalSlotsProvider>,
    );

    expect(screen.getByTestId('slot')).toHaveClass('rail-slot');
  });

  it('lets the last mounted slot of a duplicate name win', () => {
    render(<TestSlots first='a' second='a' />);

    expect(screen.getByTestId('probe-a')).toHaveTextContent('second');
  });

  it('keeps the newer slot when the earlier duplicate unmounts', () => {
    const { rerender } = render(<TestSlots first='a' second='a' />);

    rerender(<TestSlots second='a' />);
    expect(screen.getByTestId('probe-a')).toHaveTextContent('second');
  });

  it('throws outside a provider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() => render(<PortalSlot name='a' />)).toThrow(/portal slots provider/);

    spy.mockRestore();
  });
});
