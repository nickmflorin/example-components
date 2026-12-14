import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ToggleGroup, ToggleGroupItem } from '../../../../src/shadcn/toggle-group';

describe('ToggleGroup', () => {
  it('marks the pressed item and reports the next value on click', async () => {
    expect.hasAssertions();
    const onValueChange = vi.fn();
    render(
      <ToggleGroup onValueChange={onValueChange} value={['one']}>
        <ToggleGroupItem aria-label='One' value='one'>
          One
        </ToggleGroupItem>
        <ToggleGroupItem aria-label='Two' value='two'>
          Two
        </ToggleGroupItem>
      </ToggleGroup>,
    );

    expect(screen.getByRole('button', { name: 'One' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Two' })).toHaveAttribute('aria-pressed', 'false');

    await userEvent.click(screen.getByRole('button', { name: 'Two' }));

    /* An array, and Base UI passes an event-details second argument: assert on the first only. */
    expect(onValueChange.mock.calls[0][0]).toStrictEqual(['two']);
  });

  it('propagates the group size and variant onto an item with no size/variant of its own', () => {
    render(
      <ToggleGroup size='sm' value={[]} variant='outline'>
        <ToggleGroupItem aria-label='One' value='one'>
          One
        </ToggleGroupItem>
      </ToggleGroup>,
    );

    const item = screen.getByRole('button', { name: 'One' });
    expect(item).toHaveAttribute('data-size', 'sm');
    expect(item).toHaveAttribute('data-variant', 'outline');
  });
});
