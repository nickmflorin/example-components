import type { FC, ReactNode } from 'react';

import { configure, render, screen } from '@testing-library/react';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { CheckboxSize, ControlSize } from '../../../../src/appearance/enums';
import {
  CheckboxSizeClasses,
  ControlCheckboxSizes,
  ControlHeightClasses,
} from '../../../../src/appearance/sizes';
import { Field } from '../../../../src/components/forms';
import { CheckboxControl } from '../../../../src/components/input/checkbox/CheckboxControl';

interface TestFieldProps {
  readonly children: ReactNode;
  readonly size?: ControlSize;
}

const TestField: FC<TestFieldProps> = ({ children, ...props }) => (
  <Field {...props} description='Shown to others' error='Required' label='Name'>
    {children}
  </Field>
);

const boxTokensOf = (size: ControlSize): string[] =>
  CheckboxSizeClasses[ControlCheckboxSizes[size]].box.split(' ');

describe('CheckboxControl', () => {
  beforeAll(() => {
    configure({ testIdAttribute: 'data-slot' });
  });

  afterAll(() => {
    configure({ testIdAttribute: 'data-testid' });
  });

  it('defaults to the md control size outside a field', () => {
    render(<CheckboxControl />);
    expect(screen.getByTestId('checkbox-control')).toHaveClass(ControlHeightClasses.md);
    expect(screen.getByRole('checkbox')).toHaveAttribute('data-control-size', 'md');
    expect(screen.getByRole('checkbox')).toHaveClass(...boxTokensOf(ControlSize.Md));
  });

  it.each<[string, ControlSize]>(Object.values(ControlSize).map(size => [size, size]))(
    'draws the %s control size at its height and its matching box size',
    (_label, size) => {
      render(<CheckboxControl size={size} />);
      expect(screen.getByTestId('checkbox-control')).toHaveClass(ControlHeightClasses[size]);
      expect(screen.getByRole('checkbox')).toHaveAttribute('data-control-size', size);
      expect(screen.getByRole('checkbox')).toHaveClass(...boxTokensOf(size));
    },
  );

  it('lets checkboxSize win over the box size of the control size', () => {
    render(<CheckboxControl checkboxSize='xl' size={ControlSize.Xs} />);
    expect(screen.getByRole('checkbox')).toHaveClass(
      ...CheckboxSizeClasses[CheckboxSize.Xl].box.split(' '),
    );
    expect(screen.getByRole('checkbox')).toHaveAttribute('data-control-size', 'xs');
  });

  it('passes checked and disabled to the checkbox, and className to the outer element', () => {
    render(<CheckboxControl checked className='my-box' disabled />);
    expect(screen.getByRole('checkbox')).toHaveAttribute('data-state', 'checked');
    expect(screen.getByRole('checkbox')).toBeDisabled();
    expect(screen.getByTestId('checkbox-control')).toHaveClass('my-box');
    expect(screen.getByRole('checkbox')).not.toHaveClass('my-box');
  });

  it('passes name to the checkbox, so a form submits it', () => {
    render(
      <form data-slot='form'>
        <CheckboxControl checked name='agree' />
      </form>,
    );
    expect(new FormData(screen.getByTestId<HTMLFormElement>('form')).get('agree')).toBe('on');
  });
});

describe('CheckboxControl in a field', () => {
  beforeAll(() => {
    configure({ testIdAttribute: 'data-slot' });
  });

  afterAll(() => {
    configure({ testIdAttribute: 'data-testid' });
  });

  it('takes the size of the field', () => {
    render(
      <TestField size={ControlSize.Lg}>
        <CheckboxControl />
      </TestField>,
    );
    expect(screen.getByTestId('checkbox-control')).toHaveClass(ControlHeightClasses.lg);
    expect(screen.getByRole('checkbox')).toHaveAttribute('data-control-size', 'lg');
  });

  it('keeps its own size over the size of the field', () => {
    render(
      <TestField size={ControlSize.Lg}>
        <CheckboxControl size={ControlSize.Xs} />
      </TestField>,
    );
    expect(screen.getByTestId('checkbox-control')).toHaveClass(ControlHeightClasses.xs);
    expect(screen.getByRole('checkbox')).toHaveAttribute('data-control-size', 'xs');
  });

  it('is labelled by the label and takes the control id', () => {
    render(
      <TestField>
        <CheckboxControl />
      </TestField>,
    );
    expect(screen.getByRole('checkbox', { name: 'Name' })).toHaveAttribute(
      'id',
      screen.getByText('Name').getAttribute('for'),
    );
  });

  it('is described by the description then the message', () => {
    render(
      <TestField>
        <CheckboxControl />
      </TestField>,
    );
    expect(screen.getByRole('checkbox')).toHaveAttribute(
      'aria-describedby',
      `${screen.getByText('Shown to others').id} ${screen.getByRole('alert').id}`,
    );
  });

  it('is invalid when the field has an error', () => {
    render(
      <TestField>
        <CheckboxControl />
      </TestField>,
    );
    expect(screen.getByRole('checkbox')).toHaveAttribute('aria-invalid', 'true');
  });
});
