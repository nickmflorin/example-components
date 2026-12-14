import type { ReactNode } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import {
  Field,
  FieldContainer,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '../../../src/components/forms';

describe('FieldContainer', () => {
  it('renders a vertical group with data-slot', () => {
    render(<FieldContainer>content</FieldContainer>);
    const field = screen.getByRole('group');
    expect(field).toHaveAttribute('data-slot', 'field');
    expect(field).toHaveAttribute('data-orientation', 'vertical');
  });

  it('merges a custom className onto the root', () => {
    render(<FieldContainer className='my-field'>content</FieldContainer>);
    expect(screen.getByRole('group')).toHaveClass('my-field');
  });

  it("replaces its role with a caller's", () => {
    render(<FieldContainer role='region'>content</FieldContainer>);
    expect(screen.getByRole('region')).toHaveAttribute('data-slot', 'field');
    expect(screen.queryByRole('group')).toBeNull();
  });

  it('sets data-orientation from the orientation prop', () => {
    render(<FieldContainer orientation='horizontal'>content</FieldContainer>);
    expect(screen.getByRole('group')).toHaveAttribute('data-orientation', 'horizontal');
  });

  it.each<[string, boolean | undefined, string]>([
    ['sets data-invalid to true from isInvalid', true, 'true'],
    ['sets data-invalid to false with no isInvalid', undefined, 'false'],
  ])('%s', (_label, isInvalid, expected) => {
    render(<FieldContainer isInvalid={isInvalid}>content</FieldContainer>);
    expect(screen.getByRole('group')).toHaveAttribute('data-invalid', expected);
  });

  it("keeps its own data-slot against a caller's", () => {
    render(<FieldContainer data-slot='other'>content</FieldContainer>);
    expect(screen.getByRole('group')).toHaveAttribute('data-slot', 'field');
  });
});

describe('field subcomponents', () => {
  it('fieldLabel renders a label with data-slot', () => {
    render(<FieldLabel>Name</FieldLabel>);
    expect(screen.getByText('Name')).toHaveAttribute('data-slot', 'field-label');
  });

  it('fieldDescription renders with data-slot', () => {
    render(<FieldDescription>hint</FieldDescription>);
    expect(screen.getByText('hint')).toHaveAttribute('data-slot', 'field-description');
  });

  it("fieldLabel keeps its own data-slot against a caller's", () => {
    render(<FieldLabel data-slot='other'>Name</FieldLabel>);
    expect(screen.getByText('Name')).toHaveAttribute('data-slot', 'field-label');
  });

  it("fieldDescription keeps its own data-slot against a caller's", () => {
    render(<FieldDescription data-slot='other'>hint</FieldDescription>);
    expect(screen.getByText('hint')).toHaveAttribute('data-slot', 'field-description');
  });
});

describe('FieldError', () => {
  it('renders children verbatim when provided', () => {
    render(<FieldError>Something broke</FieldError>);
    expect(screen.getByRole('alert')).toHaveTextContent('Something broke');
  });

  it('has no id inside a field unless the caller passes one', () => {
    render(
      <Field helperText='Hint' label='Name'>
        <FieldError>Something broke</FieldError>
      </Field>,
    );
    expect(screen.getByRole('alert')).not.toHaveAttribute('id');
  });

  it('keeps an explicit id', () => {
    render(<FieldError id='own-id'>Something broke</FieldError>);
    expect(screen.getByRole('alert')).toHaveAttribute('id', 'own-id');
  });

  it.each<[string, ReactNode, (undefined | { readonly message?: string })[] | undefined]>([
    ['no children or errors', undefined, undefined],
    ['an empty errors array', undefined, []],
    ['blank children and no errors', '  ', undefined],
    ['only blank or message-less errors', undefined, [{ message: '  ' }, {}, undefined]],
  ])('renders nothing for %s', (_label, children, errors) => {
    render(
      <div data-testid='host'>
        <FieldError errors={errors}>{children}</FieldError>
      </div>,
    );
    expect(screen.getByTestId('host')).toBeEmptyDOMElement();
  });

  it('renders a single error message in the alert', () => {
    render(<FieldError errors={[{ message: 'Required' }]} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Required');
  });

  it('prefers children over errors', () => {
    render(<FieldError errors={[{ message: 'Required' }]}>Something broke</FieldError>);
    expect(screen.getByRole('alert')).toHaveTextContent('Something broke');
    expect(screen.queryByText('Required')).toBeNull();
  });

  it('collapses duplicate errors into one line', () => {
    render(<FieldError errors={[{ message: 'Required' }, { message: 'Required' }]} />);
    expect(screen.getAllByText('Required')).toHaveLength(1);
  });

  it('renders each distinct error as its own line, skipping blank and message-less ones', () => {
    render(
      <FieldError
        errors={[{ message: 'Too short' }, { message: 'Too plain' }, { message: ' ' }, undefined]}
      />,
    );
    const alert = screen.getByRole('alert');
    expect(alert).toContainElement(screen.getByText('Too short'));
    expect(alert).toContainElement(screen.getByText('Too plain'));
    expect(screen.getByText('Too short')).not.toBe(alert);
    expect(screen.getByText('Too plain')).not.toBe(alert);
    expect(alert).toHaveTextContent('Too shortToo plain');
  });
});
