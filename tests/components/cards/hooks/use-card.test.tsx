import type { FC, ReactNode } from 'react';

import { act, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Card } from '../../../../src/components/cards';
import { useCard } from '../../../../src/components/cards/hooks/use-card';
import { useCardSettings } from '../../../../src/components/cards/hooks/use-card-settings';

const CollapsibleCard: FC<{ readonly children?: ReactNode }> = ({ children }) => (
  <Card isCollapsible>{children}</Card>
);

interface RenderCountProps {
  readonly onRender: () => void;
}

const SettingsReader: FC<RenderCountProps> = ({ onRender }) => {
  const { contentId } = useCardSettings();
  onRender();
  return <span data-testid='settings-reader'>{contentId}</span>;
};

const StateReader: FC<RenderCountProps> = ({ onRender }) => {
  const { isOpen } = useCard();
  onRender();
  return <span data-testid='state-reader'>{isOpen ? 'open' : 'closed'}</span>;
};

const ToggleButton: FC = () => {
  const { toggle } = useCard();
  return (
    <button onClick={toggle} type='button'>
      Toggle
    </button>
  );
};

describe('useCard and useCardSettings', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('outside a Card', () => {
    it.each<[string, () => unknown]>([
      ['useCard()', () => useCard()],
      ['useCard({ strict: true })', () => useCard({ strict: true })],
      ['useCardSettings()', () => useCardSettings()],
      ['useCardSettings({ strict: true })', () => useCardSettings({ strict: true })],
    ])('%s throws', (_label, hook) => {
      expect(() => renderHook(hook)).toThrow(/outside a Card/);
    });

    it('useCard({ strict: false }) returns null', () => {
      const { result } = renderHook(() => useCard({ strict: false }));
      expect(result.current).toBeNull();
    });

    it('useCardSettings({ strict: false }) returns null', () => {
      const { result } = renderHook(() => useCardSettings({ strict: false }));
      expect(result.current).toBeNull();
    });
  });

  describe('inside a Card', () => {
    it('useCard returns the settings and the state of the card', () => {
      const { result } = renderHook(() => useCard(), { wrapper: CollapsibleCard });
      const anyId: unknown = expect.any(String);
      const anyFunction: unknown = expect.any(Function);
      const anyElement: unknown = expect.any(HTMLElement);
      const rootRef: unknown = expect.objectContaining({ current: anyElement });
      const triggerRef: unknown = expect.objectContaining({ current: null });
      expect(result.current).toStrictEqual({
        contentId: anyId,
        isCollapsible: true,
        isOpen: false,
        rootRef,
        setIsOpen: anyFunction,
        titleId: anyId,
        toggle: anyFunction,
        triggerRef,
      });
    });

    it('useCard with strict: false returns the card value rather than null', () => {
      const { result } = renderHook(() => useCard({ strict: false }), {
        wrapper: CollapsibleCard,
      });
      expect(result.current).toStrictEqual(expect.objectContaining({ isOpen: false }));
    });

    it('useCardSettings returns the settings without the state', () => {
      const { result } = renderHook(() => useCardSettings(), { wrapper: CollapsibleCard });
      const anyId: unknown = expect.any(String);
      const anyElement: unknown = expect.any(HTMLElement);
      const rootRef: unknown = expect.objectContaining({ current: anyElement });
      const triggerRef: unknown = expect.objectContaining({ current: null });
      expect(result.current).toStrictEqual({
        contentId: anyId,
        isCollapsible: true,
        rootRef,
        titleId: anyId,
        triggerRef,
      });
    });

    it('gives the content and the title different ids', () => {
      const { result } = renderHook(() => useCard(), { wrapper: CollapsibleCard });
      expect(result.current.contentId).not.toBe(result.current.titleId);
    });

    it('reports the new open state after setIsOpen', () => {
      const { result } = renderHook(() => useCard(), { wrapper: CollapsibleCard });
      act(() => result.current.setIsOpen(true));
      expect(result.current.isOpen).toBe(true);
    });

    it('flips the open state on each toggle', () => {
      const { result } = renderHook(() => useCard(), { wrapper: CollapsibleCard });
      act(() => result.current.toggle());
      expect(result.current.isOpen).toBe(true);
      act(() => result.current.toggle());
      expect(result.current.isOpen).toBe(false);
    });
  });

  describe('re-rendering', () => {
    it(
      'toggling re-renders a part reading useCard and leaves a part reading ' +
        'useCardSettings alone',
      async () => {
        expect.hasAssertions();
        const user = userEvent.setup();
        const onSettingsRender = vi.fn();
        const onStateRender = vi.fn();
        render(
          <Card isCollapsible>
            <SettingsReader onRender={onSettingsRender} />
            <StateReader onRender={onStateRender} />
            <ToggleButton />
          </Card>,
        );
        const settingsRendersBefore = onSettingsRender.mock.calls.length;
        const stateRendersBefore = onStateRender.mock.calls.length;
        await user.click(screen.getByRole('button', { name: 'Toggle' }));
        expect(screen.getByTestId('state-reader')).toHaveTextContent('open');
        expect(onStateRender.mock.calls.length).toBeGreaterThan(stateRendersBefore);
        expect(onSettingsRender).toHaveBeenCalledTimes(settingsRendersBefore);
      },
    );
  });
});
