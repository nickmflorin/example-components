import type { FC, SVGProps } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('lucide-react', async importOriginal => {
  const actual = await importOriginal<typeof import('lucide-react')>();
  return {
    ...actual,
    ChevronDown: (props: SVGProps<SVGSVGElement>) => <svg data-testid='chevron' {...props} />,
  };
});

const { Card } = await import('@/components/cards/Card');
const { CardCollapseButton } = await import('@/components/cards/CardCollapseButton');
const { CardContent } = await import('@/components/cards/CardContent');
const { CardTitle } = await import('@/components/cards/CardTitle');

interface TestCardProps {
  readonly ariaLabel?: string;
  readonly isCollapsible?: boolean;
  readonly isInitiallyOpen?: boolean;
}

const TestCard: FC<TestCardProps> = ({ ariaLabel, isCollapsible = true, isInitiallyOpen }) => (
  <Card defaultIsOpen={isInitiallyOpen} isCollapsible={isCollapsible}>
    <CardTitle>Plans</CardTitle>
    <CardCollapseButton aria-label={ariaLabel} />
    <CardContent data-testid='content' shouldKeepMounted>
      Body
    </CardContent>
  </Card>
);

describe('CardCollapseButton', () => {
  it('throws outside a Card', () => {
    expect.hasAssertions();
    const error = vi.spyOn(console, 'error').mockReturnValue(undefined);
    expect(() => render(<CardCollapseButton />)).toThrow(/outside a Card/u);
    error.mockRestore();
  });

  it('renders nothing on a card that is not collapsible', () => {
    expect.hasAssertions();
    render(<TestCard isCollapsible={false} />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('renders a button of type button with data-slot="card-collapse-button"', () => {
    expect.hasAssertions();
    render(<TestCard />);
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
    expect(screen.getByRole('button')).toHaveAttribute('data-slot', 'card-collapse-button');
  });

  it.each<[string, boolean | undefined, string]>([
    ['closed', undefined, 'false'],
    ['open', true, 'true'],
  ])('reports aria-expanded for a card that starts %s', (_label, defaultIsOpen, expected) => {
    expect.hasAssertions();
    render(<TestCard isInitiallyOpen={defaultIsOpen} />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', expected);
  });

  it('toggles the open state on each click', () => {
    expect.hasAssertions();
    render(<TestCard />);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
  });

  it('sets aria-controls to the content id only while open', () => {
    expect.hasAssertions();
    render(<TestCard />);
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-controls');
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toHaveAttribute(
      'aria-controls',
      screen.getByTestId('content').id,
    );
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-controls');
  });

  it('is named by the title when no aria-label is passed', () => {
    expect.hasAssertions();
    render(<TestCard />);
    expect(screen.getByRole('button', { name: 'Plans' })).toHaveAttribute('aria-labelledby');
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-label');
  });

  it('is named by the aria-label when one is passed, and not by the title', () => {
    expect.hasAssertions();
    render(<TestCard ariaLabel='Toggle plans' />);
    expect(screen.getByRole('button', { name: 'Toggle plans' })).toBeInTheDocument();
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-labelledby');
  });

  it('renders the icon-sm size by default, and no other icon size', () => {
    expect.hasAssertions();
    render(<TestCard />);
    expect(screen.getByRole('button')).toHaveClass('size-8');
    expect(screen.getByRole('button')).not.toHaveClass('size-6');
  });

  it('renders a passed size instead of the default', () => {
    expect.hasAssertions();
    render(
      <Card isCollapsible>
        <CardTitle>Plans</CardTitle>
        <CardCollapseButton size='icon-xs' />
      </Card>,
    );
    expect(screen.getByRole('button')).toHaveClass('size-6');
    expect(screen.getByRole('button')).not.toHaveClass('size-8');
  });

  it.each<[string, boolean | undefined, boolean]>([
    ['closed', undefined, true],
    ['open', true, false],
  ])(
    'applies the interactive-header overlay classes %s only while the card is closed',
    (_label, defaultIsOpen, hasOverlay) => {
      expect.hasAssertions();
      render(<TestCard isInitiallyOpen={defaultIsOpen} />);
      const { classList } = screen.getByRole('button');
      expect(classList.contains('group-data-[interactive]:after:absolute')).toBe(hasOverlay);
      expect(classList.contains('group-data-[interactive]:after:inset-0')).toBe(hasOverlay);
    },
  );

  it('rotates the icon only while open', () => {
    expect.hasAssertions();
    render(<TestCard />);
    expect(screen.getByTestId('chevron')).not.toHaveClass('rotate-180');
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByTestId('chevron')).toHaveClass('rotate-180');
  });
});
