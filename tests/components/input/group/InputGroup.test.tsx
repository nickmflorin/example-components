import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { InputGroup } from '../../../../src/components/input/group/InputGroup';
import { InputGroupAddon } from '../../../../src/components/input/group/InputGroupAddon';
import { InputGroupButton } from '../../../../src/components/input/group/InputGroupButton';
import { InputGroupInput } from '../../../../src/components/input/group/InputGroupInput';
import { InputGroupText } from '../../../../src/components/input/group/InputGroupText';
import { InputGroupTextarea } from '../../../../src/components/input/group/InputGroupTextarea';

describe('InputGroup', () => {
  it('renders a group wrapper carrying its className', () => {
    render(
      <InputGroup className='mb-4'>
        <InputGroupInput placeholder='Search' />
      </InputGroup>,
    );

    const group = screen.getByRole('group');
    expect(group).toHaveAttribute('data-slot', 'input-group');
    expect(group.className).toContain('mb-4');
  });

  it('routes className through to the control elements', () => {
    render(
      <InputGroup>
        <InputGroupInput className='h-12' placeholder='Search' />
      </InputGroup>,
    );

    const input = screen.getByPlaceholderText('Search');
    expect(input).toHaveAttribute('data-slot', 'input-group-control');
    expect(input.className).toContain('h-12');
  });

  it.each<[string, 'sm' | undefined, string]>([
    ['the md control height when no size is given', undefined, 'h-control-md'],
    ['the sm control height for the sm size', 'sm', 'h-control-sm'],
  ])('gives the group and its input %s', (_case, size, heightClass) => {
    render(
      <InputGroup {...(size ? { size } : {})}>
        <InputGroupInput placeholder='Search' />
      </InputGroup>,
    );
    expect(screen.getByRole('group')).toHaveClass(heightClass);
    expect(screen.getByPlaceholderText('Search')).toHaveClass(heightClass);
  });

  it('refuses an input rendered outside a group', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<InputGroupInput placeholder='Search' />)).toThrow(
      'An InputGroupInput has to be rendered inside an InputGroup.',
    );
    consoleError.mockRestore();
  });

  it('renders a textarea control', () => {
    render(
      <InputGroup>
        <InputGroupTextarea className='min-h-24' placeholder='Notes' />
      </InputGroup>,
    );

    const textarea = screen.getByPlaceholderText('Notes');
    expect(textarea.tagName).toBe('TEXTAREA');
    expect(textarea).toHaveAttribute('data-slot', 'input-group-control');
    expect(textarea.className).toContain('min-h-24');
  });

  it('defaults an addon to inline-start alignment and honors an override', () => {
    render(
      <InputGroup>
        <InputGroupAddon data-testid='start-addon'>start</InputGroupAddon>
        <InputGroupInput placeholder='Search' />
        <InputGroupAddon align='inline-end' data-testid='end-addon'>
          end
        </InputGroupAddon>
      </InputGroup>,
    );

    expect(screen.getByTestId('start-addon')).toHaveAttribute('data-align', 'inline-start');
    expect(screen.getByTestId('end-addon')).toHaveAttribute('data-align', 'inline-end');
  });

  it('focuses the control when the addon is clicked', () => {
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

  it("focuses the textarea when the toolbar's empty space is clicked", () => {
    render(
      <InputGroup>
        <InputGroupTextarea placeholder='Message' />
        <InputGroupAddon align='block-end' data-testid='toolbar'>
          <InputGroupButton>Send</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>,
    );
    fireEvent.click(screen.getByTestId('toolbar'));
    expect(screen.getByPlaceholderText('Message')).toHaveFocus();
  });

  it('does not move focus to the textarea when a toolbar button is clicked', () => {
    const onClick = vi.fn();
    render(
      <InputGroup>
        <InputGroupTextarea placeholder='Message' />
        <InputGroupAddon align='block-end'>
          <InputGroupButton onClick={onClick}>Send</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByPlaceholderText('Message')).not.toHaveFocus();
  });

  it("still runs the caller's onClick on the addon and focuses the field", () => {
    const onClick = vi.fn();
    render(
      <InputGroup>
        <InputGroupTextarea placeholder='Message' />
        <InputGroupAddon align='block-end' data-testid='toolbar' onClick={onClick}>
          <InputGroupButton>Send</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>,
    );
    fireEvent.click(screen.getByTestId('toolbar'));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByPlaceholderText('Message')).toHaveFocus();
  });

  it('renders addon text', () => {
    render(
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput placeholder='Domain' />
      </InputGroup>,
    );

    expect(screen.getByText('https://')).toBeInTheDocument();
  });
});
