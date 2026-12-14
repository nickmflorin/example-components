import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { ViewSpinnerProps } from '../../../src/components/loading/ViewSpinner';

import { ViewSpinner } from '../../../src/components/loading/ViewSpinner';

describe('ViewSpinner', () => {
  it('renders a status element', () => {
    render(<ViewSpinner />);
    expect(screen.getByRole('status')).toBeInstanceOf(HTMLDivElement);
  });

  it('puts a string label in the sr-only text and on the aria-label', () => {
    render(<ViewSpinner label='Loading' />);
    expect(screen.getByRole('status', { name: 'Loading' })).toHaveAttribute(
      'aria-label',
      'Loading',
    );
    expect(within(screen.getByRole('status')).getByText('Loading')).toHaveClass('sr-only');
  });

  it('renders a node label inside the sr-only span with no aria-label', () => {
    render(<ViewSpinner label={<b>Working</b>} />);
    expect(screen.getByRole('status')).not.toHaveAttribute('aria-label');
    expect(screen.getByRole('status')).toContainHTML('<span class="sr-only"><b>Working</b></span>');
  });

  it('lets a caller aria-label win over the string label', () => {
    render(<ViewSpinner aria-label='Custom' label='Loading' />);
    expect(screen.getByRole('status')).toHaveAttribute('aria-label', 'Custom');
  });

  it.each<[string, ViewSpinnerProps]>([
    ['no label', {}],
    ['a null label', { label: null }],
    ['an empty string label', { label: '' }],
  ])('renders no sr-only span for %s', (_name, props) => {
    render(<ViewSpinner {...props} />);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('merges the className and keeps the base classes', () => {
    render(<ViewSpinner className='extra' />);
    expect(screen.getByRole('status')).toHaveClass(
      'extra',
      'size-8',
      'shrink-0',
      'rounded-full',
      'border-2',
      'border-primary',
      'border-t-transparent',
      'animate-spin',
    );
  });

  it('forwards other div props', () => {
    render(<ViewSpinner data-testid='spinner' title='Busy' />);
    expect(screen.getByTestId('spinner')).toHaveAttribute('title', 'Busy');
    expect(screen.getByTestId('spinner')).toBe(screen.getByRole('status'));
  });
});
