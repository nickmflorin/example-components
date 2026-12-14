import { render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '../../../../../src/components/input/select/legacy/Select';

function renderOpenSelect(
  contentProps: Partial<React.ComponentProps<typeof SelectContent>> = {},
  triggerSize?: 'md' | 'sm',
) {
  return render(
    <Select open value='a'>
      <SelectTrigger data-testid='select-trigger' {...(triggerSize ? { size: triggerSize } : {})}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent {...contentProps}>
        <SelectGroup>
          <SelectLabel>Letters</SelectLabel>
          <SelectItem value='a'>Alpha</SelectItem>
          <SelectSeparator data-testid='select-separator' />
          <SelectItem value='b'>Beta</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>,
  );
}

describe('Select', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
    Element.prototype.hasPointerCapture = vi.fn(() => false);
    Element.prototype.releasePointerCapture = vi.fn();
    global.ResizeObserver = class {
      disconnect = vi.fn();
      observe = vi.fn();
      unobserve = vi.fn();
    };
  });

  it('renders the open content with its label and options', () => {
    renderOpenSelect();
    expect(screen.getByText('Letters')).toHaveAttribute('data-slot', 'select-label');
    expect(screen.getAllByRole('option')).toHaveLength(2);
  });

  it.each<[string, 'md' | 'sm' | undefined, string]>([
    ['holds the md control height when no size is given', undefined, 'h-control-md'],
    ['holds the sm control height for the sm size', 'sm', 'h-control-sm'],
  ])('trigger %s', (_case, triggerSize, heightClass) => {
    renderOpenSelect({}, triggerSize);
    expect(screen.getByTestId('select-trigger')).toHaveClass(heightClass);
    expect(screen.getByTestId('select-trigger')).toHaveAttribute('data-size', triggerSize ?? 'md');
  });

  it('renders popper-positioned content with the popper classes', () => {
    renderOpenSelect({ align: 'start', position: 'popper' });
    const content = screen.getByRole('listbox');
    expect(content).toHaveAttribute('data-slot', 'select-content');
    expect(content.className).toContain('translate-y-1');
  });

  it('opens below its trigger by default rather than over it', () => {
    renderOpenSelect();
    expect(screen.getByRole('listbox').className).toContain('data-[side=bottom]:translate-y-1');
  });

  it('marks the selected item with an indicator slot', () => {
    renderOpenSelect();
    const selected = screen
      .getAllByRole('option')
      .find(o => o.getAttribute('data-state') === 'checked');
    expect(selected).toBeTruthy();
    expect(selected?.querySelector('[data-slot="select-item-indicator"]')).toBeTruthy();
  });

  it('renders the separator between items', () => {
    renderOpenSelect();
    expect(screen.getByTestId('select-separator')).toHaveAttribute('data-slot', 'select-separator');
  });
});
