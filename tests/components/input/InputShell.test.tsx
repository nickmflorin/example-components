import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { InputShell } from '../../../src/components/input/InputShell';

describe('InputShell', () => {
  it('renders its content in a div on the input surface with a chevron', () => {
    render(<InputShell content='Pick a fruit' data-testid='shell' />);
    const shell = screen.getByTestId('shell');
    expect(shell.tagName).toBe('DIV');
    expect(shell).toHaveAttribute('data-slot', 'input-shell');
    expect(shell).toHaveTextContent('Pick a fruit');
    expect(shell).toContainHTML('chevron-icon');
  });

  it('leaves the chevron off when hasChevron is false', () => {
    render(<InputShell content='Pick a fruit' data-testid='shell' hasChevron={false} />);
    expect(screen.getByTestId('shell')).not.toContainHTML('chevron-icon');
  });

  it('renders the leading node before the content only when it has content', () => {
    render(
      <>
        <InputShell content='With' data-testid='with' leading='Lead' />
        <InputShell content='Without' data-testid='without' leading={null} />
      </>,
    );
    expect(screen.getByTestId('with')).toHaveTextContent('LeadWith');
    expect(screen.getByTestId('without')).toHaveTextContent(/^Without$/);
  });

  it('draws the shell on its child element when asChild is set', () => {
    render(
      <InputShell asChild content='Pick a fruit' data-testid='shell'>
        <button type='button'>Trigger</button>
      </InputShell>,
    );
    const shell = screen.getByRole('button');
    expect(shell).toHaveAttribute('data-slot', 'input-shell');
    expect(shell).toHaveAttribute('data-testid', 'shell');
    expect(shell).toHaveTextContent('TriggerPick a fruit');
  });
});
