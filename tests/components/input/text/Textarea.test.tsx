import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Textarea } from '../../../../src/components/input/text/textarea/Textarea';

describe('Textarea', () => {
  it('renders a textarea element', () => {
    render(<Textarea />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
    expect(screen.getByRole('textbox').tagName).toBe('TEXTAREA');
  });

  it('has data-slot="textarea"', () => {
    render(<Textarea />);
    expect(screen.getByRole('textbox')).toHaveAttribute('data-slot', 'textarea');
  });

  it('forwards value and onChange', () => {
    const onChange = vi.fn();
    render(<Textarea onChange={onChange} value='hello' />);
    const textarea = screen.getByRole('textbox');
    expect(textarea).toHaveValue('hello');
    fireEvent.change(textarea, { target: { value: 'world' } });
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('applies additional className', () => {
    render(<Textarea className='custom-class' />);
    expect(screen.getByRole('textbox')).toHaveClass('custom-class');
  });

  it('forwards placeholder', () => {
    render(<Textarea placeholder='Enter text' />);
    expect(screen.getByPlaceholderText('Enter text')).toBeInTheDocument();
  });

  it('forwards disabled prop', () => {
    render(<Textarea disabled />);
    expect(screen.getByRole('textbox')).toBeDisabled();
  });

  it('forwards aria-invalid attribute', () => {
    render(<Textarea aria-invalid='true' />);
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
  });

  it('forwards rows prop', () => {
    render(<Textarea rows={5} />);
    expect(screen.getByRole('textbox')).toHaveAttribute('rows', '5');
  });

  it('sets the default and coarse-pointer type and padding, with no conversation style', () => {
    render(<Textarea />);
    const textarea = screen.getByRole('textbox');
    expect(textarea).toHaveClass('text-sm', 'pointer-coarse:text-base', 'px-3');
    expect(textarea).not.toHaveClass('conversation-text');
  });

  it.each([['md:text-sm'], ['dark:bg-input/30'], ['dark:bg-input-background']])(
    'carries no %s class',
    unwanted => {
      render(<Textarea />);
      expect(screen.getByRole('textbox')).not.toHaveClass(unwanted);
    },
  );
});
