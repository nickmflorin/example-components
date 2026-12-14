import type { FC } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { FieldControlProps, FieldErrorValue } from '../../../src/components/forms';
import type { ControllerFieldState } from 'react-hook-form';

import {
  Field,
  FieldDescription,
  FieldLabel,
  useFieldControl,
} from '../../../src/components/forms';

const TestControl: FC<FieldControlProps> = props => {
  const { size, ...control } = useFieldControl(props);
  return <div {...control} data-resolved-size={size} data-testid='control' />;
};

const ValidFieldState = {
  invalid: false,
  isDirty: false,
  isTouched: false,
  isValidating: false,
} as const satisfies ControllerFieldState;

describe('Field validity', () => {
  it.each<[string, FieldErrorValue, string]>([
    ['false leaves it valid', false, 'false'],
    ['null leaves it valid', null, 'false'],
    ['undefined leaves it valid', undefined, 'false'],
    ['true marks it invalid', true, 'true'],
    ['a blank string leaves it valid', '  ', 'false'],
    ['a message marks it invalid', 'Required', 'true'],
    ['a hook-form error with a message marks it invalid', { message: 'Bad', type: 'x' }, 'true'],
    ['a hook-form error with no message marks it invalid', { type: 'required' }, 'true'],
  ])('%s', (_label, error, expected) => {
    render(
      <Field data-testid='field' error={error} label='Name'>
        <TestControl />
      </Field>,
    );
    expect(screen.getByTestId('field')).toHaveAttribute('data-invalid', expected);
  });

  it.each<[string, FieldErrorValue, string]>([
    ['a string', 'Required', 'Required'],
    ['a hook-form error with a message', { message: 'Too short', type: 'minLength' }, 'Too short'],
  ])('shows %s as the error in place of the helper text', (_label, error, expected) => {
    render(
      <Field error={error} helperText='Pick a name' label='Name'>
        <TestControl />
      </Field>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent(expected);
    expect(screen.queryByText('Pick a name')).toBeNull();
  });

  it.each<[string, FieldErrorValue]>([
    ['false', false],
    ['null', null],
    ['undefined', undefined],
    ['true', true],
    ['a blank string', '  '],
    ['a hook-form error with no message', { type: 'required' }],
  ])('keeps the helper text and shows no error when the error is %s', (_label, error) => {
    render(
      <Field error={error} helperText='Pick a name' label='Name'>
        <TestControl />
      </Field>,
    );
    expect(screen.getByText('Pick a name')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('follows fieldState.invalid and shows the fieldState error message', () => {
    render(
      <Field
        data-testid='field'
        fieldState={{
          ...ValidFieldState,
          error: { message: 'Too short', type: 'minLength' },
          invalid: true,
        }}
        label='Name'
      >
        <TestControl />
      </Field>,
    );
    expect(screen.getByTestId('field')).toHaveAttribute('data-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Too short');
  });

  it('follows fieldState.invalid when it is false', () => {
    render(
      <Field data-testid='field' fieldState={ValidFieldState} label='Name'>
        <TestControl />
      </Field>,
    );
    expect(screen.getByTestId('field')).toHaveAttribute('data-invalid', 'false');
  });

  it('gives an error message the id that the control is described by', () => {
    render(
      <Field error='Required' helperText='Pick a name' label='Name'>
        <TestControl />
      </Field>,
    );
    expect(screen.getByRole('alert').id).not.toBe('');
    expect(screen.getByTestId('control')).toHaveAttribute(
      'aria-describedby',
      screen.getByRole('alert').id,
    );
  });

  it('leaves the control valid when the error is a blank string', () => {
    render(
      <Field error='   ' helperText='Pick a name' label='Name'>
        <TestControl />
      </Field>,
    );
    expect(screen.getByTestId('control')).not.toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Pick a name')).toBeInTheDocument();
  });

  it('marks the field invalid and keeps the helper text when the error is true', () => {
    render(
      <Field data-testid='field' error helperText='Pick a name' label='Name'>
        <TestControl />
      </Field>,
    );
    expect(screen.getByTestId('field')).toHaveAttribute('data-invalid', 'true');
    expect(screen.getByTestId('control')).toHaveAttribute(
      'aria-describedby',
      screen.getByText('Pick a name').id,
    );
  });
});

describe('Field wiring', () => {
  it('describes the control by the description alone when there is no message', () => {
    render(
      <Field description='Shown to others' label='Name'>
        <TestControl />
      </Field>,
    );
    expect(screen.getByTestId('control')).toHaveAttribute(
      'aria-describedby',
      screen.getByText('Shown to others').id,
    );
  });

  it('describes the control by the helper text alone when there is no description', () => {
    render(
      <Field helperText='Pick a name' label='Name'>
        <TestControl />
      </Field>,
    );
    expect(screen.getByTestId('control')).toHaveAttribute(
      'aria-describedby',
      screen.getByText('Pick a name').id,
    );
  });

  it('describes the control by the error message', () => {
    render(
      <Field error='Required' label='Name'>
        <TestControl />
      </Field>,
    );
    expect(screen.getByTestId('control')).toHaveAttribute(
      'aria-describedby',
      screen.getByRole('alert').id,
    );
  });

  it('describes the control by the description then the message', () => {
    render(
      <Field description='Shown to others' helperText='Pick a name' label='Name'>
        <TestControl />
      </Field>,
    );
    expect(screen.getByTestId('control')).toHaveAttribute(
      'aria-describedby',
      `${screen.getByText('Shown to others').id} ${screen.getByText('Pick a name').id}`,
    );
  });

  it('gives the control no aria-describedby when neither renders', () => {
    render(
      <Field description='' helperText='' label='Name'>
        <TestControl />
      </Field>,
    );
    expect(screen.getByTestId('control')).not.toHaveAttribute('aria-describedby');
  });

  it('points the label at the control, and the control at the label', () => {
    render(
      <Field label='Name'>
        <TestControl />
      </Field>,
    );
    expect(screen.getByText('Name')).toHaveAttribute('for', screen.getByTestId('control').id);
    expect(screen.getByTestId('control')).toHaveAttribute(
      'aria-labelledby',
      screen.getByText('Name').id,
    );
  });

  it('defaults the size to md', () => {
    render(
      <Field label='Name'>
        <TestControl />
      </Field>,
    );
    expect(screen.getByTestId('control')).toHaveAttribute('data-resolved-size', 'md');
  });

  it('passes a size prop to the control', () => {
    render(
      <Field label='Name' size='sm'>
        <TestControl />
      </Field>,
    );
    expect(screen.getByTestId('control')).toHaveAttribute('data-resolved-size', 'sm');
  });
});

describe('Field root', () => {
  it('has no group role unless the caller passes one', () => {
    render(
      <Field label='Name'>
        <TestControl />
      </Field>,
    );
    expect(screen.queryByRole('group')).toBeNull();
  });

  it('takes the group role a caller passes', () => {
    render(
      <Field label='Name' role='group'>
        <TestControl />
      </Field>,
    );
    expect(screen.getByRole('group')).toHaveAttribute('data-slot', 'field');
  });

  it('is vertical by default', () => {
    render(
      <Field data-testid='field' label='Name'>
        <TestControl />
      </Field>,
    );
    expect(screen.getByTestId('field')).toHaveAttribute('data-orientation', 'vertical');
  });
});

describe('Field vertical layout', () => {
  it('renders the label, description, control, then helper text', () => {
    render(
      <Field description='Shown to others' helperText='Pick a name' label='Name'>
        <TestControl />
      </Field>,
    );
    const description = screen.getByText('Shown to others');
    const control = screen.getByTestId('control');
    expect(screen.getByText('Name').compareDocumentPosition(description)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(description.compareDocumentPosition(control)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(control.compareDocumentPosition(screen.getByText('Pick a name'))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });
});

describe('Field hidden label', () => {
  it('still names its control when the label is hidden', () => {
    render(
      <Field isLabelHidden label='Name'>
        <TestControl />
      </Field>,
    );
    expect(screen.getByLabelText('Name')).toBe(screen.getByTestId('control'));
    expect(screen.getByText('Name')).toHaveAttribute('for', screen.getByTestId('control').id);
  });

  it('hides the label visually when the label is hidden', () => {
    render(
      <Field isLabelHidden label='Name'>
        <TestControl />
      </Field>,
    );
    expect(screen.getByText('Name')).toHaveClass('sr-only');
  });

  it.each<[string, boolean | undefined]>([
    ['absent', undefined],
    ['false', false],
  ])('shows the label when isLabelHidden is %s', (_label, isLabelHidden) => {
    render(
      <Field isLabelHidden={isLabelHidden} label='Name'>
        <TestControl />
      </Field>,
    );
    expect(screen.getByText('Name')).not.toHaveClass('sr-only');
  });

  it('still describes the control by the helper text when the label is hidden', () => {
    render(
      <Field helperText='Pick a name' isLabelHidden label='Name'>
        <TestControl />
      </Field>,
    );
    expect(screen.getByTestId('control')).toHaveAttribute(
      'aria-describedby',
      screen.getByText('Pick a name').id,
    );
  });
});

describe('Field label accessory', () => {
  it.each([{ orientation: 'horizontal' } as const, { orientation: 'vertical' } as const])(
    'renders the accessory beside the label and outside it in the $orientation orientation',
    layout => {
      render(
        <Field label='Name' labelAccessory={<button type='button'>Help</button>} {...layout}>
          <TestControl />
        </Field>,
      );
      const label = screen.getByText('Name');
      const accessory = screen.getByRole('button', { name: 'Help' });
      expect(label).not.toContainElement(accessory);
      expect(accessory.matches('label + button')).toBe(true);
    },
  );

  it.each([{ orientation: 'horizontal' } as const, { orientation: 'vertical' } as const])(
    'leaves the control name and description unchanged in the $orientation orientation',
    layout => {
      render(
        <Field
          description='Shown to others'
          label='Name'
          labelAccessory={<button type='button'>Help</button>}
          {...layout}
        >
          <TestControl />
        </Field>,
      );
      expect(screen.getByTestId('control')).toHaveAccessibleName('Name');
      expect(screen.getByTestId('control')).toHaveAccessibleDescription('Shown to others');
    },
  );

  it('gives the label the alignment class beside an accessory when horizontal', () => {
    render(
      <Field label='Name' labelAccessory='(?)' orientation='horizontal'>
        <TestControl />
      </Field>,
    );
    expect(screen.getByText('Name')).toHaveClass('field-label-align');
  });

  it('adds no wrapper around the label without an accessory', () => {
    render(
      <Field data-testid='field' label='Name'>
        <TestControl />
      </Field>,
    );
    expect(screen.getByText('Name').matches('[data-testid="field"] > label')).toBe(true);
  });
});

describe('Field caller parts', () => {
  it('points a caller FieldLabel at the control and keeps the class it carries', () => {
    render(
      <Field label={<FieldLabel className='my-label'>Name</FieldLabel>}>
        <TestControl />
      </Field>,
    );
    expect(screen.getAllByText('Name')).toHaveLength(1);
    expect(screen.getByText('Name')).toHaveAttribute('data-slot', 'field-label');
    expect(screen.getByText('Name')).toHaveAttribute('for', screen.getByTestId('control').id);
    expect(screen.getByText('Name')).toHaveClass('my-label');
    expect(screen.getByTestId('control')).toHaveAttribute(
      'aria-labelledby',
      screen.getByText('Name').id,
    );
  });

  it('hides a caller FieldLabel beside the class it carries when the label is hidden', () => {
    render(
      <Field isLabelHidden label={<FieldLabel className='my-label'>Name</FieldLabel>}>
        <TestControl />
      </Field>,
    );
    expect(screen.getByText('Name')).toHaveClass('sr-only', 'my-label');
    expect(screen.getByLabelText('Name')).toBe(screen.getByTestId('control'));
  });

  it('names the control by a label element that is not a FieldLabel', () => {
    render(
      <Field label={<span>Name</span>}>
        <TestControl />
      </Field>,
    );
    expect(screen.getAllByText('Name')).toHaveLength(1);
    expect(screen.getByLabelText('Name')).toBe(screen.getByTestId('control'));
  });

  it('describes the control by a caller FieldDescription and keeps the class it carries', () => {
    render(
      <Field
        description={
          <FieldDescription className='my-description'>Shown to others</FieldDescription>
        }
        label='Name'
      >
        <TestControl />
      </Field>,
    );
    expect(screen.getAllByText('Shown to others')).toHaveLength(1);
    expect(screen.getByText('Shown to others')).toHaveClass('my-description');
    expect(screen.getByText('Shown to others').id).not.toBe('');
    expect(screen.getByTestId('control')).toHaveAttribute(
      'aria-describedby',
      screen.getByText('Shown to others').id,
    );
  });
});

describe('Field horizontal layout', () => {
  it('marks the root horizontal', () => {
    render(
      <Field data-testid='field' label='Name' orientation='horizontal'>
        <TestControl />
      </Field>,
    );
    expect(screen.getByTestId('field')).toHaveAttribute('data-orientation', 'horizontal');
  });

  it('puts the control before the label column by default', () => {
    render(
      <Field description='Shown to others' label='Name' orientation='horizontal'>
        <TestControl />
      </Field>,
    );
    const label = screen.getByText('Name');
    expect(screen.getByTestId('control').compareDocumentPosition(label)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(label.compareDocumentPosition(screen.getByText('Shown to others'))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it('puts the control after the label column for the right side', () => {
    render(
      <Field
        controlSide='right'
        description='Shown to others'
        label='Name'
        orientation='horizontal'
      >
        <TestControl />
      </Field>,
    );
    const description = screen.getByText('Shown to others');
    expect(screen.getByText('Name').compareDocumentPosition(description)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(description.compareDocumentPosition(screen.getByTestId('control'))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it.each<['left' | 'right']>([['left'], ['right']])(
    'puts the helper text after the row with the control on the %s',
    controlSide => {
      render(
        <Field
          controlSide={controlSide}
          description='Shown to others'
          helperText='Pick a name'
          label='Name'
          orientation='horizontal'
        >
          <TestControl />
        </Field>,
      );
      const helper = screen.getByText('Pick a name');
      expect(screen.getByTestId('control').compareDocumentPosition(helper)).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      );
      expect(screen.getByText('Name').compareDocumentPosition(helper)).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      );
      expect(screen.getByText('Shown to others').compareDocumentPosition(helper)).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      );
    },
  );

  it('puts the error after the row', () => {
    render(
      <Field error='Required' label='Name' orientation='horizontal'>
        <TestControl />
      </Field>,
    );
    const alert = screen.getByRole('alert');
    expect(screen.getByTestId('control').compareDocumentPosition(alert)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(screen.getByText('Name').compareDocumentPosition(alert)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it('gives the label the alignment class', () => {
    render(
      <Field label='Name' orientation='horizontal'>
        <TestControl />
      </Field>,
    );
    expect(screen.getByText('Name')).toHaveClass('field-label-align');
  });
});
