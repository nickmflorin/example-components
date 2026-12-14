import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { StatusPill } from '../../../src/components/statuses/status-pill';

describe('StatusPill', () => {
  it('renders the done state with the check icon', () => {
    render(<StatusPill data-testid='pill'>Done</StatusPill>);
    const pill = screen.getByTestId('pill');
    expect(pill).toHaveAttribute('data-status', 'done');
    expect(pill).toHaveTextContent('Done');
    expect(pill.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(pill.querySelector('svg')).toHaveClass('text-success-indicator');
  });

  it('renders the process state with the spinner icon', () => {
    render(
      <StatusPill data-testid='pill' status='process'>
        In process
      </StatusPill>,
    );
    const pill = screen.getByTestId('pill');
    expect(pill).toHaveAttribute('data-status', 'process');
    expect(pill.querySelector('svg')).toHaveClass('text-muted-foreground');
  });

  it('merges a custom className', () => {
    render(
      <StatusPill className='ml-2' data-testid='pill'>
        Done
      </StatusPill>,
    );
    expect(screen.getByTestId('pill')).toHaveClass('ml-2');
  });
});
