import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { Status } from '../../../../appearance/enums';

import { UserMessageQueueIconButton } from '../../queue/UserMessageQueueIconButton';

describe('UserMessageQueueIconButton', () => {
  it.each<[`${Status}` | undefined, string]>([
    ['empty', 'bg-empty-vivid'],
    ['error', 'bg-error-vivid'],
    ['info', 'bg-info-vivid'],
    ['success', 'bg-success-vivid'],
    ['warning', 'bg-warning-vivid'],
    [undefined, 'bg-foreground'],
  ])('draws a dimmed bell, and the count on a badge in the tone of a %s queue', (status, tone) => {
    render(
      <UserMessageQueueIconButton
        aria-label='2 issues'
        count={2}
        countBadge='2'
        countLabel='2 issues'
        status={status}
        wiggleKey={1}
      />,
    );
    expect(screen.getByTitle('2 issues')).toHaveClass(tone);
    expect(screen.getByTitle('2 issues')).toHaveTextContent('2');
    expect(screen.getByTestId('user-message-queue-bell')).toHaveClass(
      'lucide-bell',
      'text-foreground/75',
      'group-data-[state=open]:text-foreground',
    );
  });

  it('shows the count the trigger capped on its badge', () => {
    render(
      <UserMessageQueueIconButton
        aria-label='12 issues'
        count={12}
        countBadge='5+'
        countLabel='5+ issues'
        status='error'
        wiggleKey={1}
      />,
    );
    expect(screen.getByTitle('5+ issues')).toHaveTextContent('5+');
  });

  it('draws the bell alone for a queue listing nothing', () => {
    render(
      <UserMessageQueueIconButton
        aria-label='No issues'
        count={0}
        countBadge='0'
        countLabel='No issues'
        wiggleKey={0}
      />,
    );
    expect(screen.getByTestId('user-message-queue-bell')).toHaveClass('text-foreground/50');
    expect(screen.queryByTitle('No issues')).not.toBeInTheDocument();
  });

  it('merges the caller class onto its root', () => {
    render(
      <UserMessageQueueIconButton
        aria-label='1 issue'
        className='ms-2'
        count={1}
        countBadge='1'
        countLabel='1 issue'
        wiggleKey={1}
      />,
    );
    expect(screen.getByRole('button', { name: '1 issue' })).toHaveClass('ms-2', 'rounded-full');
  });

  it('picks itself out of the header while hovered and while its list is open', () => {
    render(
      <UserMessageQueueIconButton
        aria-label='1 issue'
        count={1}
        countBadge='1'
        countLabel='1 issue'
        wiggleKey={1}
      />,
    );
    expect(screen.getByRole('button', { name: '1 issue' })).toHaveClass(
      'cursor-pointer',
      'hover:bg-surface-floating-hover',
      'data-[state=open]:bg-surface-floating-hover',
    );
  });
});
