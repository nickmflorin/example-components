import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { ProgressBarProps } from '../ProgressBar';

import { ProgressBar } from '../ProgressBar';

describe('ProgressBar', () => {
  it.each<[string, number, string]>([
    ['a fraction inside the range', 0.25, '25'],
    ['a fraction below the range', -0.4, '0'],
    ['a fraction above the range', 1.8, '100'],
    ['a fraction between two whole percents', 0.333, '33'],
  ])('announces %s as a whole percent', (_label, fraction, expected) => {
    render(<ProgressBar aria-label='Uploading' fraction={fraction} />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', expected);
  });

  it('announces the range its value is read against', () => {
    render(<ProgressBar aria-label='Uploading' fraction={0.5} />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
  });

  it('carries its label, so what is progressing is announced alongside how far it has gone', () => {
    render(<ProgressBar aria-label='Uploading' fraction={0.5} />);
    expect(screen.getByRole('progressbar', { name: 'Uploading' })).toBeInTheDocument();
  });

  it('leaves the accessibility tree when it is decorative', () => {
    render(<ProgressBar aria-hidden fraction={0.5} />);
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    expect(screen.getByRole('progressbar', { hidden: true })).toBeInTheDocument();
  });

  it.each<[string, number, string]>([
    ['the fraction it is given', 0.4, 'width: 40%'],
    ['the clamped fraction rather than the one it was given', 2, 'width: 100%'],
  ])('fills to %s', (_label, fraction, expected) => {
    const { container } = render(<ProgressBar aria-label='Uploading' fraction={fraction} />);
    expect(container.innerHTML).toContain(expected);
  });

  it.each<[string, ProgressBarProps['tone'], string]>([
    ['the primary tone where the caller names none', undefined, 'bg-primary'],
    ['the primary tone it is given', 'primary', 'bg-primary'],
    ['the destructive tone it is given', 'destructive', 'bg-destructive/80'],
    ['the success tone it is given', 'success', 'bg-success-indicator/80'],
  ])('fills in %s', (_label, tone, expected) => {
    const { container } = render(<ProgressBar aria-label='Uploading' fraction={0.5} tone={tone} />);
    expect(container.querySelector('[data-slot="progress-bar-fill"]')).toHaveClass(expected);
  });

  it('merges the class it is given onto the track, so the caller wins the conflict', () => {
    render(<ProgressBar aria-label='Uploading' className='h-3' fraction={0.5} />);
    expect(screen.getByRole('progressbar')).toHaveClass('h-3', 'rounded-full');
  });
});
