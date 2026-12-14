import type { FC, ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { InputGroup } from '../../../../src/components/input/group/InputGroup';
import { InputGroupAddon } from '../../../../src/components/input/group/InputGroupAddon';
import { InputGroupTextarea } from '../../../../src/components/input/group/InputGroupTextarea';

interface TestInputGroupAddonProps {
  readonly children?: ReactNode;
}

const TestInputGroupAddon: FC<TestInputGroupAddonProps> = ({ children }) => (
  <InputGroup>
    <InputGroupTextarea placeholder='Message' />
    <InputGroupAddon align='block-end' data-testid='addon'>
      {children}
    </InputGroupAddon>
  </InputGroup>
);

describe('InputGroupAddon', () => {
  it('focuses the field when its empty space is clicked', () => {
    render(<TestInputGroupAddon>icon</TestInputGroupAddon>);
    fireEvent.click(screen.getByTestId('addon'));
    expect(screen.getByPlaceholderText('Message')).toHaveFocus();
  });

  it('focuses the field when non-interactive content inside it is clicked', () => {
    render(
      <TestInputGroupAddon>
        <span data-testid='label'>0 / 100</span>
      </TestInputGroupAddon>,
    );
    fireEvent.click(screen.getByTestId('label'));
    expect(screen.getByPlaceholderText('Message')).toHaveFocus();
  });

  it.each<[string, ReactNode]>([
    ['a button', <button data-testid='control' key='control' type='button' />],
    [
      'a link',
      <a data-testid='control' href='/items' key='control'>
        Items
      </a>,
    ],
    ['an input', <input data-testid='control' key='control' />],
    [
      'an element with a tabindex',
      <div data-testid='control' key='control' role='listbox' tabIndex={0}>
        Menu
      </div>,
    ],
    [
      'content inside a button',
      <button key='control' type='button'>
        <span data-testid='control'>Send</span>
      </button>,
    ],
  ])('leaves focus alone when %s inside it is clicked', (_label, control) => {
    render(<TestInputGroupAddon>{control}</TestInputGroupAddon>);
    fireEvent.click(screen.getByTestId('control'));
    expect(screen.getByPlaceholderText('Message')).not.toHaveFocus();
  });

  it('leaves focus alone when a click comes from a portaled descendant', () => {
    render(
      <TestInputGroupAddon>
        {createPortal(<span data-testid='portaled'>Menu item</span>, document.body)}
      </TestInputGroupAddon>,
    );
    fireEvent.click(screen.getByTestId('portaled'));
    expect(screen.getByPlaceholderText('Message')).not.toHaveFocus();
  });

  it('focuses the field when an interactive element only wraps the whole group', () => {
    render(
      <div tabIndex={-1}>
        <TestInputGroupAddon>icon</TestInputGroupAddon>
      </div>,
    );
    fireEvent.click(screen.getByTestId('addon'));
    expect(screen.getByPlaceholderText('Message')).toHaveFocus();
  });
});
