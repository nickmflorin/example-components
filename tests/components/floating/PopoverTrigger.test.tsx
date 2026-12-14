import type { ReactElement } from 'react';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { Popover } from '../../../src/components/floating/Popover';
import { PopoverTrigger } from '../../../src/components/floating/PopoverTrigger';

describe('PopoverTrigger', () => {
  it('renders its children in a trigger button that opens the popover', async () => {
    expect.hasAssertions();
    render(
      <Popover>
        <PopoverTrigger>Open filters</PopoverTrigger>
      </Popover>,
    );
    const trigger = screen.getByRole('button', { name: 'Open filters' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });

  it('renders its element child as the trigger when asChild is set', async () => {
    expect.hasAssertions();
    render(
      <Popover>
        <PopoverTrigger asChild isNativeButton>
          <button data-testid='custom' type='button'>
            Custom filters
          </button>
        </PopoverTrigger>
      </Popover>,
    );
    const trigger = screen.getByRole('button', { name: 'Custom filters' });
    expect(trigger).toHaveAttribute('data-testid', 'custom');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });

  it.each<[string, ReactElement]>([
    [
      'a plain trigger',
      <PopoverTrigger isDisabled key='plain'>
        Open filters
      </PopoverTrigger>,
    ],
    [
      'an asChild trigger',
      <PopoverTrigger asChild isDisabled isNativeButton key='as-child'>
        <button type='button'>Open filters</button>
      </PopoverTrigger>,
    ],
  ])('does not open from %s while isDisabled is set', async (_label, disabledTrigger) => {
    expect.hasAssertions();
    render(<Popover>{disabledTrigger}</Popover>);
    const button = screen.getByRole('button', { name: 'Open filters' });
    await userEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });
});
