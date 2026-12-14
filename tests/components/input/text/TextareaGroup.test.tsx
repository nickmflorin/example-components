import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { TextareaGroup } from '../../../../src/components/input/text/textarea/TextareaGroup';

describe('TextareaGroup', () => {
  it('bounds the textarea height by the min and max row counts', () => {
    render(<TextareaGroup maxRows={8} minRows={2} placeholder='Message' />);
    const textarea = screen.getByPlaceholderText('Message');
    expect(textarea.style.minHeight).toBe('calc(2lh + 1.5rem)');
    expect(textarea.style.maxHeight).toBe('calc(8lh + 1.5rem)');
  });

  it('scrolls the textarea once it reaches the max height', () => {
    render(<TextareaGroup maxRows={4} minRows={1} placeholder='Message' />);
    expect(screen.getByPlaceholderText('Message')).toHaveClass('overflow-y-auto');
  });

  it("keeps the caller's own style beside the row bounds", () => {
    render(
      <TextareaGroup maxRows={4} minRows={1} placeholder='Message' style={{ width: '50%' }} />,
    );
    expect(screen.getByPlaceholderText('Message').style.width).toBe('50%');
  });

  it('renders its children in the toolbar beneath the textarea', () => {
    render(
      <TextareaGroup maxRows={4} minRows={1} placeholder='Message'>
        <button type='button'>Send</button>
      </TextareaGroup>,
    );
    expect(screen.getAllByRole('group').at(0)).toContainElement(
      screen.getByRole('button', { name: 'Send' }),
    );
  });

  it('marks the group disabled when the textarea is', () => {
    render(<TextareaGroup disabled maxRows={4} minRows={1} placeholder='Message' />);
    expect(screen.getAllByRole('group').at(0)).toHaveAttribute('data-disabled', 'true');
    expect(screen.getByPlaceholderText('Message')).toBeDisabled();
  });

  it('sets the conversation type on the textarea for the conversation text style', () => {
    render(
      <TextareaGroup maxRows={4} minRows={1} placeholder='Message' textStyle='conversation' />,
    );
    expect(screen.getByPlaceholderText('Message')).toHaveClass(
      'conversation-text',
      'pointer-coarse:text-base',
    );
  });

  it('adds no text style class to the textarea by default', () => {
    render(<TextareaGroup maxRows={4} minRows={1} placeholder='Message' />);
    expect(screen.getByPlaceholderText('Message')).not.toHaveClass('conversation-text');
  });

  it('adds no text style class to the textarea for the default text style', () => {
    render(<TextareaGroup maxRows={4} minRows={1} placeholder='Message' textStyle='default' />);
    expect(screen.getByPlaceholderText('Message')).not.toHaveClass('conversation-text');
  });

  it.each<[string, 'conversation' | 'default' | undefined]>([
    ['the conversation style', 'conversation'],
    ['the default style', 'default'],
    ['no style', undefined],
  ])('keeps the text style prop off the DOM given %s', (_label, textStyle) => {
    render(<TextareaGroup maxRows={4} minRows={1} placeholder='Message' textStyle={textStyle} />);
    expect(screen.getByPlaceholderText('Message')).not.toHaveAttribute('textstyle');
  });

  it('marks the group enabled otherwise', () => {
    render(<TextareaGroup maxRows={4} minRows={1} placeholder='Message' />);
    expect(screen.getAllByRole('group').at(0)).toHaveAttribute('data-disabled', 'false');
  });
});
