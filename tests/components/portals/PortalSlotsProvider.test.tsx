import type { FC } from 'react';
import { use } from 'react';

import { act, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { PortalSlotsContextValue } from '../../../src/components/portals/context';

import { PortalSlotsProvider } from '../../../src/components/portals';
import { PortalSlotsContext } from '../../../src/components/portals/context';

const onRegistry = vi.fn<(registry: null | PortalSlotsContextValue) => void>();

const TestRegistryReader: FC = () => {
  onRegistry(use(PortalSlotsContext));
  return null;
};

const TestProvider: FC = () => (
  <PortalSlotsProvider>
    <TestRegistryReader />
  </PortalSlotsProvider>
);

const latestRegistry = (): PortalSlotsContextValue => {
  const registry = onRegistry.mock.lastCall?.[0];
  if (registry === null || registry === undefined) {
    throw new Error('The provider published no registry.');
  }
  return registry;
};

describe('PortalSlotsProvider', () => {
  it('publishes an element registered under a name', () => {
    onRegistry.mockClear();
    render(<TestProvider />);
    const element = document.createElement('div');
    act(() => latestRegistry().register('rail', element));
    expect(latestRegistry().slots.get('rail')).toBe(element);
  });

  it('keeps the same registry when the registered element is registered again', () => {
    onRegistry.mockClear();
    render(<TestProvider />);
    const element = document.createElement('div');
    act(() => latestRegistry().register('rail', element));
    const { slots } = latestRegistry();
    act(() => latestRegistry().register('rail', element));
    expect(latestRegistry().slots).toBe(slots);
  });

  it('keeps an element registered when a different element unregisters the name', () => {
    onRegistry.mockClear();
    render(<TestProvider />);
    const element = document.createElement('div');
    act(() => latestRegistry().register('rail', element));
    act(() => latestRegistry().unregister('rail', document.createElement('div')));
    expect(latestRegistry().slots.get('rail')).toBe(element);
  });
});
