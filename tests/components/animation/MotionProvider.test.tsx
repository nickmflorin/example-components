import type { ReactNode } from 'react';

import { render, screen } from '@testing-library/react';
import { LazyMotion } from 'motion/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { MotionProvider } from '../../../src/components/animation/MotionProvider';

vi.mock('motion/react', async importOriginal => ({
  ...(await importOriginal<typeof import('motion/react')>()),
  LazyMotion: vi.fn(({ children }: { readonly children: ReactNode }) => <>{children}</>),
}));

describe('MotionProvider', () => {
  beforeEach(() => {
    vi.mocked(LazyMotion).mockClear();
  });

  it('renders its children', () => {
    render(
      <MotionProvider>
        <span>Child</span>
      </MotionProvider>,
    );
    expect(screen.getByText('Child')).toBeInTheDocument();
  });

  it('wraps its children in a LazyMotion when it is the outermost provider', () => {
    render(
      <MotionProvider>
        <span>Child</span>
      </MotionProvider>,
    );
    expect(LazyMotion).toHaveBeenCalledTimes(1);
  });

  it('renders the children of a nested provider directly, without a second LazyMotion', () => {
    render(
      <MotionProvider>
        <MotionProvider>
          <span>Nested child</span>
        </MotionProvider>
      </MotionProvider>,
    );
    expect(screen.getByText('Nested child')).toBeInTheDocument();
    expect(LazyMotion).toHaveBeenCalledTimes(1);
  });
});
