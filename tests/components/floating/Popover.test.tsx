import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import { Popover } from '../../../src/components/floating/Popover';
import { PopoverPopup } from '../../../src/components/floating/PopoverPopup';
import { PopoverTrigger } from '../../../src/components/floating/PopoverTrigger';

describe('Popover', () => {
  beforeAll(() => {
    global.ResizeObserver = class {
      disconnect = vi.fn();
      observe = vi.fn();
      unobserve = vi.fn();
    };
  });

  it('reports its open state through onOpenChange when the trigger is pressed', async () => {
    expect.hasAssertions();
    const onOpenChange = vi.fn();
    render(
      <Popover onOpenChange={onOpenChange}>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverPopup>Popup body</PopoverPopup>
      </Popover>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true, expect.anything());
    expect(screen.getByText('Popup body')).toBeInTheDocument();
  });

  it('stays closed while controlled closed', async () => {
    expect.hasAssertions();
    render(
      <Popover isOpen={false}>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverPopup>Popup body</PopoverPopup>
      </Popover>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(screen.queryByText('Popup body')).not.toBeInTheDocument();
  });
});
