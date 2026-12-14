import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Input } from '../../../src/components/input/Input';

describe('Input', () => {
  it('renders an input element', () => {
    render(<Input />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('has data-slot="input"', () => {
    render(<Input />);
    expect(screen.getByRole('textbox')).toHaveAttribute('data-slot', 'input');
  });

  it('forwards type prop', () => {
    render(<Input type='email' />);
    expect(screen.getByRole('textbox')).toHaveAttribute('type', 'email');
  });

  it('forwards value and onChange', () => {
    const onChange = vi.fn();
    render(<Input onChange={onChange} value='hello' />);
    const input = screen.getByRole('textbox');
    expect(input).toHaveValue('hello');
    fireEvent.change(input, { target: { value: 'world' } });
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('applies additional className', () => {
    render(<Input className='custom-class' />);
    expect(screen.getByRole('textbox')).toHaveClass('custom-class');
  });

  it('forwards placeholder', () => {
    render(<Input placeholder='Enter text' />);
    expect(screen.getByPlaceholderText('Enter text')).toBeInTheDocument();
  });

  it('forwards disabled prop', () => {
    render(<Input disabled />);
    expect(screen.getByRole('textbox')).toBeDisabled();
  });

  it('forwards aria-invalid attribute', () => {
    render(<Input aria-invalid='true' />);
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
  });

  it.each<[string, { readonly size?: 'sm' }, string]>([
    ['holds the md control height when no size is given', {}, 'h-control-md'],
    ['holds the sm control height for the sm size', { size: 'sm' }, 'h-control-sm'],
  ])('%s', (_case, props, heightClass) => {
    render(<Input {...props} />);
    expect(screen.getByRole('textbox')).toHaveClass(heightClass);
  });

  it('never forwards the control size to the DOM size attribute', () => {
    render(<Input size='sm' />);
    expect(screen.getByRole('textbox')).not.toHaveAttribute('size');
  });

  it('forwards the native width hint to the DOM size attribute beside the control size', () => {
    render(<Input htmlSize={12} size='sm' />);
    expect(screen.getByRole('textbox')).toHaveAttribute('size', '12');
    expect(screen.getByRole('textbox')).toHaveClass('h-control-sm');
  });

  it('defaults to text type when no type given', () => {
    render(<Input />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });
});
