import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { FieldError, FieldHelperText } from '../../../src/components/forms';

describe('FieldHelperText', () => {
  it('renders renderable children in the helper text slot, muted', () => {
    render(<FieldHelperText>Pick a name</FieldHelperText>);
    expect(screen.getByText('Pick a name')).toHaveAttribute('data-slot', 'field-helper-text');
    expect(screen.getByText('Pick a name')).toHaveClass('text-muted-foreground');
    expect(screen.getByText('Pick a name')).not.toHaveClass('text-destructive');
  });

  it('keeps the id it was given', () => {
    render(<FieldHelperText id='message'>Pick a name</FieldHelperText>);
    expect(screen.getByText('Pick a name')).toHaveAttribute('id', 'message');
  });

  it.each<[string, boolean | string]>([
    ['a boolean', false],
    ['a blank string', '  '],
  ])('renders nothing when the children are %s', (_label, children) => {
    render(
      <div data-testid='host'>
        <FieldHelperText>{children}</FieldHelperText>
      </div>,
    );
    expect(screen.getByTestId('host')).toBeEmptyDOMElement();
  });

  it('renders nothing with no children', () => {
    render(
      <div data-testid='host'>
        <FieldHelperText />
      </div>,
    );
    expect(screen.getByTestId('host')).toBeEmptyDOMElement();
  });

  it('shares its text size, line height and weight with the error', () => {
    render(
      <>
        <FieldHelperText>Pick a name</FieldHelperText>
        <FieldError>Required</FieldError>
      </>,
    );
    const typography = ['text-xs', 'leading-3.5', 'font-normal'];
    expect(screen.getByText('Pick a name')).toHaveClass(...typography);
    expect(screen.getByRole('alert')).toHaveClass(...typography);
  });

  it('differs from the error only in color', () => {
    render(
      <>
        <FieldHelperText>Pick a name</FieldHelperText>
        <FieldError>Required</FieldError>
      </>,
    );
    expect(screen.getByText('Pick a name')).toHaveClass('text-muted-foreground');
    expect(screen.getByRole('alert')).toHaveClass('text-destructive');
    expect(screen.getByRole('alert')).not.toHaveClass('text-muted-foreground');
  });
});
