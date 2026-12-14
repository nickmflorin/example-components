import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { UserMessageContext } from '../../user-message/context';
import { UserMessageActions } from '../../user-message/UserMessageActions';

describe('UserMessageActions', () => {
  it('renders its actions in a centred row that wraps', () => {
    render(
      <UserMessageActions data-testid='actions'>
        <button type='button'>Try again</button>
        <button type='button'>Get help</button>
      </UserMessageActions>,
    );
    const actions = screen.getByTestId('actions');
    expect(actions).toHaveClass('flex', 'flex-wrap', 'justify-center');
    expect(actions).toContainElement(screen.getByRole('button', { name: 'Try again' }));
    expect(actions).toContainElement(screen.getByRole('button', { name: 'Get help' }));
  });

  it('renders its actions in a left-aligned row in a left-aligned message', () => {
    render(
      <UserMessageContext value={{ alignment: 'left', density: 'md', isTinted: true }}>
        <UserMessageActions data-testid='actions'>
          <button type='button'>Try again</button>
        </UserMessageActions>
      </UserMessageContext>,
    );
    const actions = screen.getByTestId('actions');
    expect(actions).toHaveClass('flex-wrap', 'justify-start');
    expect(actions).not.toHaveClass('justify-center');
  });

  it('takes the alignment it names over the one its message hands down', () => {
    render(
      <UserMessageContext value={{ alignment: 'left', density: 'md', isTinted: true }}>
        <UserMessageActions alignment='center' data-testid='actions'>
          <button type='button'>Try again</button>
        </UserMessageActions>
      </UserMessageContext>,
    );
    expect(screen.getByTestId('actions')).toHaveClass('justify-center');
  });

  it.each([
    ['sm', 'gap-1.5'],
    ['md', 'gap-2'],
    ['lg', 'gap-3'],
  ] as const)('spaces its actions for a %s message', (density, gap) => {
    render(
      <UserMessageActions data-testid='actions' density={density}>
        <button type='button'>Try again</button>
      </UserMessageActions>,
    );
    expect(screen.getByTestId('actions')).toHaveClass(gap);
  });

  it('merges the caller class onto its root and forwards the rest of its props', () => {
    render(
      <UserMessageActions className='gap-4' data-testid='actions' id='session-error-actions'>
        <button type='button'>Try again</button>
      </UserMessageActions>,
    );
    const actions = screen.getByTestId('actions');
    expect(actions).toHaveClass('gap-4', 'flex-wrap');
    expect(actions).not.toHaveClass('gap-2');
    expect(actions).toHaveAttribute('id', 'session-error-actions');
  });
});
