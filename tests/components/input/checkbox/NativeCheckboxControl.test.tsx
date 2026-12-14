import type { ComponentProps, FC, ReactNode } from 'react';

import { configure, fireEvent, render, screen } from '@testing-library/react';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import { CheckboxSize, Color, ControlSize } from '../../../../src/appearance/enums';
import {
  CheckboxSizeClasses,
  ControlCheckboxSizes,
  ControlHeightClasses,
} from '../../../../src/appearance/sizes';
import { Field } from '../../../../src/components/forms';

vi.mock('lucide-react', async importOriginal => ({
  ...(await importOriginal<typeof import('lucide-react')>()),
  CheckIcon: (props: ComponentProps<'svg'>) => <svg {...props} data-slot='check-icon' />,
}));

const { NativeCheckboxControl } =
  await import('../../../../src/components/input/checkbox/NativeCheckboxControl');

interface TestFieldProps {
  readonly children: ReactNode;
  readonly size?: ControlSize;
}

const TestField: FC<TestFieldProps> = ({ children, ...props }) => (
  <Field {...props} description='Shown to others' error='Required' label='Name'>
    {children}
  </Field>
);

const boxTokensOf = (size: CheckboxSize): string[] => CheckboxSizeClasses[size].box.split(' ');

describe('NativeCheckboxControl', () => {
  beforeAll(() => {
    configure({ testIdAttribute: 'data-slot' });
  });

  afterAll(() => {
    configure({ testIdAttribute: 'data-testid' });
  });

  it('renders a native checkbox drawn without the browser look', () => {
    render(<NativeCheckboxControl />);
    const box = screen.getByRole('checkbox');
    expect(box).toHaveAttribute('type', 'checkbox');
    expect(box).toHaveAttribute('data-slot', 'checkbox');
    expect(box).toHaveClass('appearance-none');
  });

  it('carries the primary color on its root without a color, and the color it is given', () => {
    const { rerender } = render(<NativeCheckboxControl />);
    expect(screen.getByTestId('native-checkbox-control')).toHaveAttribute(
      'data-color',
      Color.Primary,
    );
    rerender(<NativeCheckboxControl color={Color.Error} />);
    expect(screen.getByTestId('native-checkbox-control')).toHaveAttribute(
      'data-color',
      Color.Error,
    );
  });

  it('follows the checked state it is given, and toggles on click when uncontrolled', () => {
    const { rerender } = render(<NativeCheckboxControl checked onChange={vi.fn()} />);
    expect(screen.getByRole('checkbox')).toBeChecked();
    rerender(<NativeCheckboxControl checked={false} onChange={vi.fn()} />);
    expect(screen.getByRole('checkbox')).not.toBeChecked();
    rerender(<NativeCheckboxControl key='uncontrolled' />);
    fireEvent.click(screen.getByRole('checkbox'));
    expect(screen.getByRole('checkbox')).toBeChecked();
  });

  it('shows its mark only through the checked state of the box', () => {
    render(<NativeCheckboxControl />);
    expect(screen.getByTestId('check-icon')).toHaveClass('invisible', 'peer-checked:visible');
  });

  it('defaults to the md control size and its matching box and mark', () => {
    render(<NativeCheckboxControl />);
    const mdBox = ControlCheckboxSizes[ControlSize.Md];
    expect(screen.getByTestId('native-checkbox-control')).toHaveClass(
      ControlHeightClasses[ControlSize.Md],
    );
    expect(screen.getByRole('checkbox')).toHaveAttribute('data-control-size', ControlSize.Md);
    expect(screen.getByRole('checkbox')).toHaveClass(...boxTokensOf(mdBox));
    expect(screen.getByTestId('check-icon')).toHaveClass(CheckboxSizeClasses[mdBox].mark);
  });

  it.each<[string, ControlSize]>(Object.values(ControlSize).map(size => [size, size]))(
    'draws the %s control size at its height and its matching box size',
    (_label, size) => {
      render(<NativeCheckboxControl size={size} />);
      expect(screen.getByTestId('native-checkbox-control')).toHaveClass(ControlHeightClasses[size]);
      expect(screen.getByRole('checkbox')).toHaveAttribute('data-control-size', size);
      expect(screen.getByRole('checkbox')).toHaveClass(...boxTokensOf(ControlCheckboxSizes[size]));
    },
  );

  it('lets checkboxSize win over the box size of the control size', () => {
    render(<NativeCheckboxControl checkboxSize={CheckboxSize.Xl} size={ControlSize.Xs} />);
    expect(screen.getByRole('checkbox')).toHaveClass(...boxTokensOf(CheckboxSize.Xl));
    expect(screen.getByTestId('check-icon')).toHaveClass(CheckboxSizeClasses[CheckboxSize.Xl].mark);
    expect(screen.getByTestId('native-checkbox-control')).toHaveClass(
      ControlHeightClasses[ControlSize.Xs],
    );
  });

  it('puts className on the root and passes disabled to the checkbox', () => {
    render(<NativeCheckboxControl className='my-box' disabled />);
    expect(screen.getByTestId('native-checkbox-control')).toHaveClass('my-box');
    expect(screen.getByRole('checkbox')).not.toHaveClass('my-box');
    expect(screen.getByRole('checkbox')).toBeDisabled();
  });

  it('passes name to the checkbox, so a form submits it', () => {
    render(
      <form data-slot='form'>
        <NativeCheckboxControl defaultChecked name='agree' />
      </form>,
    );
    expect(new FormData(screen.getByTestId<HTMLFormElement>('form')).get('agree')).toBe('on');
  });
});

describe('NativeCheckboxControl in a field', () => {
  beforeAll(() => {
    configure({ testIdAttribute: 'data-slot' });
  });

  afterAll(() => {
    configure({ testIdAttribute: 'data-testid' });
  });

  it('takes the size of the field, and keeps its own over it', () => {
    const { rerender } = render(
      <TestField size={ControlSize.Lg}>
        <NativeCheckboxControl />
      </TestField>,
    );
    expect(screen.getByTestId('native-checkbox-control')).toHaveClass(
      ControlHeightClasses[ControlSize.Lg],
    );
    expect(screen.getByRole('checkbox')).toHaveAttribute('data-control-size', ControlSize.Lg);
    rerender(
      <TestField size={ControlSize.Lg}>
        <NativeCheckboxControl size={ControlSize.Xs} />
      </TestField>,
    );
    expect(screen.getByRole('checkbox')).toHaveAttribute('data-control-size', ControlSize.Xs);
  });

  it('is labelled by the label and takes the control id', () => {
    render(
      <TestField>
        <NativeCheckboxControl />
      </TestField>,
    );
    expect(screen.getByRole('checkbox', { name: 'Name' })).toHaveAttribute(
      'id',
      screen.getByText('Name').getAttribute('for'),
    );
  });

  it('is described by the description then the message, and invalid with an error', () => {
    render(
      <TestField>
        <NativeCheckboxControl />
      </TestField>,
    );
    expect(screen.getByRole('checkbox')).toHaveAttribute(
      'aria-describedby',
      `${screen.getByText('Shown to others').id} ${screen.getByRole('alert').id}`,
    );
    expect(screen.getByRole('checkbox')).toHaveAttribute('aria-invalid', 'true');
  });
});
