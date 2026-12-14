import type { ComponentProps } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('lucide-react', async importOriginal => ({
  ...(await importOriginal<Record<string, unknown>>()),
  ArrowLeft: (props: ComponentProps<'svg'>) => <svg {...props} data-testid='arrow-left' />,
}));

const { BackIconButton } = await import('../../../src/components/buttons/BackIconButton');
const { Link } = await import('../../../src/components/buttons/Link');

describe('BackIconButton', () => {
  it('renders the caller link as a ghost icon-sized control', () => {
    render(
      <BackIconButton>
        <Link aria-label='Back to sessions' to='/sessions' />
      </BackIconButton>,
    );
    const link = screen.getByRole('link', { name: 'Back to sessions' });
    expect(link).toHaveAttribute('data-slot', 'icon-button');
    expect(link).toHaveAttribute('data-variant', 'ghost');
    expect(link).toHaveAttribute('data-color', 'neutral');
    expect(link).toHaveAttribute('data-size', 'sm');
  });

  it('draws the left arrow inside a link that has no children', () => {
    render(
      <BackIconButton>
        <Link aria-label='Back to sessions' to='/sessions' />
      </BackIconButton>,
    );
    expect(screen.getByRole('link', { name: 'Back to sessions' })).toContainElement(
      screen.getByTestId('arrow-left'),
    );
  });

  it('keeps the text of a link that has children and adds the arrow beside it', () => {
    render(
      <BackIconButton>
        <Link aria-label='Back to sessions' to='/sessions'>
          Sessions
        </Link>
      </BackIconButton>,
    );
    const link = screen.getByRole('link', { name: 'Back to sessions' });
    expect(link).toHaveTextContent('Sessions');
    expect(link).toContainElement(screen.getByTestId('arrow-left'));
  });

  it('keeps the link href and its own aria-label as its accessible name', () => {
    render(
      <BackIconButton>
        <Link aria-label='Back to sessions' to='/sessions' />
      </BackIconButton>,
    );
    expect(screen.getByRole('link', { name: 'Back to sessions' })).toHaveAttribute(
      'href',
      '/sessions',
    );
  });

  it('renders no button element around the link', () => {
    render(
      <BackIconButton>
        <Link aria-label='Back to sessions' to='/sessions' />
      </BackIconButton>,
    );
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
