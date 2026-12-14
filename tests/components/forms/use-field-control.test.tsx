import type { FC } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { FieldControlProps } from '../../../src/components/forms';

import { Field, useFieldControl } from '../../../src/components/forms';

const TestControl: FC<FieldControlProps> = props => {
  const { size, ...control } = useFieldControl(props);
  return <div {...control} data-resolved-size={size} data-testid='control' />;
};

describe('useFieldControl', () => {
  it('gives the control the field control id', () => {
    render(
      <Field label='Name'>
        <TestControl />
      </Field>,
    );
    expect(screen.getByTestId('control').id).not.toBe('');
    expect(screen.getByText('Name')).toHaveAttribute('for', screen.getByTestId('control').id);
  });

  it('keeps the id the control has', () => {
    render(
      <Field label='Name'>
        <TestControl id='own-id' />
      </Field>,
    );
    expect(screen.getByTestId('control')).toHaveAttribute('id', 'own-id');
  });

  it('joins its own aria-describedby with the field description and message', () => {
    render(
      <Field description='Shown to others' helperText='Pick one' label='Name'>
        <TestControl aria-describedby='own-hint' />
      </Field>,
    );
    expect(screen.getByTestId('control')).toHaveAttribute(
      'aria-describedby',
      `own-hint ${screen.getByText('Shown to others').id} ${screen.getByText('Pick one').id}`,
    );
  });

  it('marks the control invalid when the field is invalid', () => {
    render(
      <Field error='Required' label='Name'>
        <TestControl />
      </Field>,
    );
    expect(screen.getByTestId('control')).toHaveAttribute('aria-invalid', 'true');
  });

  it('is labelled by the label unless it names its own', () => {
    render(
      <Field label='Name'>
        <TestControl />
      </Field>,
    );
    expect(screen.getByTestId('control')).toHaveAttribute(
      'aria-labelledby',
      screen.getByText('Name').id,
    );
  });

  it('keeps the aria-labelledby the control has', () => {
    render(
      <Field label='Name'>
        <TestControl aria-labelledby='own-label' />
      </Field>,
    );
    expect(screen.getByTestId('control')).toHaveAttribute('aria-labelledby', 'own-label');
  });

  it('takes the size of the field and reports it as the control size', () => {
    render(
      <Field label='Name' size='lg'>
        <TestControl />
      </Field>,
    );
    expect(screen.getByTestId('control')).toHaveAttribute('data-resolved-size', 'lg');
    expect(screen.getByTestId('control')).toHaveAttribute('data-control-size', 'lg');
  });

  it('keeps the size the control has and reports it as the control size', () => {
    render(
      <Field label='Name' size='lg'>
        <TestControl size='xs' />
      </Field>,
    );
    expect(screen.getByTestId('control')).toHaveAttribute('data-resolved-size', 'xs');
    expect(screen.getByTestId('control')).toHaveAttribute('data-control-size', 'xs');
  });

  it('keeps the props it was given outside a field', () => {
    render(<TestControl aria-describedby='own-hint' size='sm' />);
    expect(screen.getByTestId('control')).toHaveAttribute('aria-describedby', 'own-hint');
    expect(screen.getByTestId('control')).toHaveAttribute('data-resolved-size', 'sm');
  });

  it('adds nothing to the props outside a field', () => {
    render(<TestControl />);
    expect(screen.getByTestId('control')).not.toHaveAttribute('id');
    expect(screen.getByTestId('control')).not.toHaveAttribute('aria-invalid');
    expect(screen.getByTestId('control')).not.toHaveAttribute('aria-labelledby');
    expect(screen.getByTestId('control')).not.toHaveAttribute('data-control-size');
  });
});
