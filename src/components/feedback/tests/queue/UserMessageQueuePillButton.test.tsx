import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { Status } from '../../../../appearance/enums';

import { UserMessageQueuePillButton } from '../../queue/UserMessageQueuePillButton';

describe('UserMessageQueuePillButton', () => {
  it.each<[`${Status}` | undefined, string]>([
    ['empty', 'text-empty-strong'],
    ['error', 'text-error-strong'],
    ['info', 'text-info-strong'],
    ['success', 'text-success-strong'],
    ['warning', 'text-warning-strong'],
    [undefined, 'text-foreground'],
  ])('wears the tone of a %s queue', (status, tone) => {
    render(
      <UserMessageQueuePillButton
        count={3}
        countBadge='3'
        countLabel='3 issues'
        status={status}
        wiggleKey={1}
      />,
    );
    const pill = screen.getByRole('button', { name: '3 issues' });
    expect(pill).toHaveClass(tone);
    expect(pill).toHaveAttribute('data-count', '3');
  });

  it("draws the status glyph and a caret as a dropdown button's", () => {
    render(
      <UserMessageQueuePillButton
        count={2}
        countBadge='2'
        countLabel='2 issues'
        status='warning'
        wiggleKey={1}
      />,
    );
    const pill = screen.getByRole('button', { name: '2 issues' });
    expect(pill).toContainHTML('lucide-traffic-cone');
    expect(pill).toContainHTML('data-slot="chevron-icon"');
  });

  it('draws a neutral check for a queue listing nothing', () => {
    render(
      <UserMessageQueuePillButton
        count={0}
        countBadge='0'
        countLabel='No issues'
        status={undefined}
        wiggleKey={0}
      />,
    );
    const pill = screen.getByRole('button', { name: 'No issues' });
    expect(pill).toHaveClass('text-foreground');
    expect(pill).toContainHTML('lucide-check');
  });

  it('merges the caller class onto its root', () => {
    render(
      <UserMessageQueuePillButton
        className='ms-2'
        count={1}
        countBadge='1'
        countLabel='1 issue'
        wiggleKey={1}
      />,
    );
    expect(screen.getByRole('button', { name: '1 issue' })).toHaveClass('ms-2', 'rounded-full');
  });
});
