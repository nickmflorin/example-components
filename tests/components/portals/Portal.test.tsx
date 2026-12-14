import type { FC } from 'react';
import { renderToString } from 'react-dom/server';

import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Portal, PortalSlot, PortalSlotsProvider } from '../../../src/components/portals';

interface TestSlotPortalProps {
  readonly hasSlot: boolean;
}

const TestSlotPortal: FC<TestSlotPortalProps> = ({ hasSlot }) => (
  <PortalSlotsProvider>
    <Portal slot='rail'>
      <p data-testid='child'>Body</p>
    </Portal>
    {hasSlot ? <PortalSlot data-testid='slot' name='rail' /> : null}
  </PortalSlotsProvider>
);

describe('Portal', () => {
  it('renders nothing when the container is null', () => {
    render(
      <div data-testid='host'>
        <Portal container={null}>
          <p data-testid='child'>Body</p>
        </Portal>
      </div>,
    );

    expect(screen.getByTestId('host')).toBeEmptyDOMElement();
  });

  it('renders its children into the container element without a provider', () => {
    const target = document.createElement('div');
    document.body.append(target);

    render(
      <Portal container={target}>
        <p data-testid='child'>Body</p>
      </Portal>,
    );

    expect(target).toContainElement(screen.getByTestId('child'));
    target.remove();
  });

  it('renders nothing until the named slot mounts, then renders into it', () => {
    const { rerender } = render(<TestSlotPortal hasSlot={false} />);
    expect(screen.queryByTestId('child')).toBeNull();

    rerender(<TestSlotPortal hasSlot />);
    expect(screen.getByTestId('slot')).toContainElement(screen.getByTestId('child'));
  });

  it('stops rendering after the slot unmounts', () => {
    const { rerender } = render(<TestSlotPortal hasSlot />);
    expect(screen.getByTestId('child')).toBeInTheDocument();

    rerender(<TestSlotPortal hasSlot={false} />);
    expect(screen.queryByTestId('child')).toBeNull();
  });

  it('throws for a slot portal outside a provider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() =>
      render(
        <Portal slot='rail'>
          <p data-testid='child'>Body</p>
        </Portal>,
      ),
    ).toThrow(/portal slots provider/);

    spy.mockRestore();
  });

  it('emits nothing from a server render of a slot portal', () => {
    expect(renderToString(<TestSlotPortal hasSlot={false} />)).toBe('');
  });
});
