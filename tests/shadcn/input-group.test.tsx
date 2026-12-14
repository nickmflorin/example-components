import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupTextarea,
} from '../../src/shadcn/input-group';

describe('shadcn/input-group', () => {
  it('focuses the input when the addon is clicked', () => {
    render(
      <InputGroup>
        <InputGroupAddon data-testid='addon'>icon</InputGroupAddon>
        <InputGroupInput placeholder='Search' />
      </InputGroup>,
    );
    fireEvent.click(screen.getByTestId('addon'));
    expect(screen.getByPlaceholderText('Search')).toHaveFocus();
  });

  it('leaves focus alone when the click lands on a button inside the addon', () => {
    const onClick = vi.fn();
    render(
      <InputGroup>
        <InputGroupInput placeholder='Search' />
        <InputGroupAddon align='inline-end'>
          <InputGroupButton onClick={onClick}>Go</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Go' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByPlaceholderText('Search')).not.toHaveFocus();
  });

  it('renders a textarea control that carries its className and the control slot', () => {
    render(
      <InputGroup>
        <InputGroupTextarea className='min-h-24' placeholder='Notes' />
      </InputGroup>,
    );
    const textarea = screen.getByPlaceholderText('Notes');
    expect(textarea.tagName).toBe('TEXTAREA');
    expect(textarea).toHaveAttribute('data-slot', 'input-group-control');
    expect(textarea).toHaveClass('min-h-24');
  });
});
