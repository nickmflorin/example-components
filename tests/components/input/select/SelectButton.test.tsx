import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { SelectButton } from '../../../../src/components/input/select/SelectButton';

describe('SelectButton', () => {
  it('shows the placeholder when it has no children', () => {
    render(<SelectButton placeholder='Pick a fruit' />);
    expect(screen.getByRole('button')).toHaveTextContent('Pick a fruit');
  });

  it('shows its children in place of the placeholder', () => {
    render(<SelectButton placeholder='Pick a fruit'>Apple</SelectButton>);
    expect(screen.getByRole('button')).toHaveTextContent('Apple');
    expect(screen.queryByText('Pick a fruit')).not.toBeInTheDocument();
  });

  it('shows the placeholder when its children render nothing', () => {
    render(<SelectButton placeholder='Pick a fruit'>{null}</SelectButton>);
    expect(screen.getByRole('button')).toHaveTextContent('Pick a fruit');
  });

  it('renders a leading node inside the button', () => {
    render(<SelectButton leading={<span data-testid='leading' />} placeholder='Pick a fruit' />);
    expect(screen.getByRole('button')).toContainElement(screen.getByTestId('leading'));
  });

  it('is a button that does not submit a form', () => {
    render(<SelectButton placeholder='Pick a fruit' />);
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
  });

  it('wears the input surface focus treatment and not the button focus ring', () => {
    render(<SelectButton placeholder='Pick a fruit' />);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('focus-visible:ring-0');
    expect(button).toHaveClass('not-aria-invalid:focus-visible:outline-primary/60');
    expect(button).not.toHaveClass('focus-visible:ring-2');
  });
});
