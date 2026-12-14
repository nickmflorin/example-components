import type { PropsWithChildren } from 'react';

import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { AnimatePresenceProps } from 'motion/react';

const presenceProps = vi.fn<(props: Pick<AnimatePresenceProps, 'initial'>) => void>();

vi.mock('motion/react', async importOriginal => {
  const actual = await importOriginal<typeof import('motion/react')>();
  return {
    ...actual,
    AnimatePresence: (props: PropsWithChildren<AnimatePresenceProps>) => {
      presenceProps({ initial: props.initial });
      return <div data-testid='presence'>{props.children}</div>;
    },
  };
});

const { ConditionallyAnimatePresence } =
  await import('@/components/animation/ConditionallyAnimatePresence');

describe('ConditionallyAnimatePresence', () => {
  beforeEach(() => {
    presenceProps.mockClear();
  });

  it.each<[string, boolean | undefined]>([
    ['by default', undefined],
    ['when isAnimated is true', true],
  ])('wraps its children in AnimatePresence %s, forwarding its props', (_label, isAnimated) => {
    expect.hasAssertions();
    render(
      <ConditionallyAnimatePresence initial={false} isAnimated={isAnimated}>
        <span>Child</span>
      </ConditionallyAnimatePresence>,
    );
    expect(screen.getByTestId('presence')).toContainElement(screen.getByText('Child'));
    expect(presenceProps).toHaveBeenCalledWith({ initial: false });
  });

  it('renders its children directly, without AnimatePresence, when isAnimated is false', () => {
    expect.hasAssertions();
    render(
      <ConditionallyAnimatePresence initial={false} isAnimated={false}>
        <span>Child</span>
      </ConditionallyAnimatePresence>,
    );
    expect(screen.getByText('Child')).toBeInTheDocument();
    expect(screen.queryByTestId('presence')).toBeNull();
    expect(presenceProps).not.toHaveBeenCalled();
  });
});
