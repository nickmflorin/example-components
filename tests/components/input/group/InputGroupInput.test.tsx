import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ControlSize } from '../../../../src/appearance/enums';
import { ControlHeightClasses } from '../../../../src/appearance/sizes';
import { Field } from '../../../../src/components/forms';
import { InputGroup } from '../../../../src/components/input/group/InputGroup';
import { InputGroupInput } from '../../../../src/components/input/group/InputGroupInput';

describe('InputGroupInput in a field', () => {
  it('takes the control id the label points at, and is named by the label', () => {
    render(
      <Field label='Name'>
        <InputGroup>
          <InputGroupInput />
        </InputGroup>
      </Field>,
    );
    const input = screen.getByRole('textbox', { name: 'Name' });
    expect(input.id).not.toBe('');
    expect(screen.getByText('Name')).toHaveAttribute('for', input.id);
  });

  it('is described by the description then the message, and invalid with an error', () => {
    render(
      <Field description='Shown to others' error='Required' label='Name'>
        <InputGroup>
          <InputGroupInput />
        </InputGroup>
      </Field>,
    );
    const input = screen.getByRole('textbox');
    expect(input).toHaveAttribute(
      'aria-describedby',
      `${screen.getByText('Shown to others').id} ${screen.getByRole('alert').id}`,
    );
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });

  it('keeps the height of the group over the size of the field', () => {
    render(
      <Field label='Name' size={ControlSize.Lg}>
        <InputGroup size={ControlSize.Sm}>
          <InputGroupInput />
        </InputGroup>
      </Field>,
    );
    const input = screen.getByRole('textbox');
    expect(input).toHaveClass(ControlHeightClasses[ControlSize.Sm]);
    expect(input).not.toHaveClass(ControlHeightClasses[ControlSize.Lg]);
  });
});

describe('InputGroupInput outside a field', () => {
  it('takes no id, description or validity of its own', () => {
    render(
      <InputGroup>
        <InputGroupInput />
      </InputGroup>,
    );
    const input = screen.getByRole('textbox');
    expect(input).not.toHaveAttribute('id');
    expect(input).not.toHaveAttribute('aria-describedby');
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(input).not.toHaveAttribute('aria-labelledby');
  });
});
