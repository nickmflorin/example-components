import { useState } from 'react';

import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  ComboboxValue,
  useComboboxAnchor,
} from '../../../../src/shadcn/combobox';

type Framework = { label: string; value: string };
type FrameworkGroup = { items: Framework[]; label: string };

const GROUPS: FrameworkGroup[] = [
  {
    items: [
      { label: 'Next.js', value: 'next' },
      { label: 'Remix', value: 'remix' },
    ],
    label: 'React',
  },
  {
    items: [{ label: 'SvelteKit', value: 'svelte' }],
    label: 'Svelte',
  },
];

const GroupedCombobox = (props: { readonly onValueChange?: (value: Framework | null) => void }) => (
  <Combobox items={GROUPS} onValueChange={props.onValueChange} open>
    <ComboboxValue placeholder='Pick a framework' />
    <ComboboxInput placeholder='Search frameworks...' />
    <ComboboxContent data-testid='combobox-content'>
      <ComboboxEmpty>No match.</ComboboxEmpty>
      <ComboboxList>
        {(group: FrameworkGroup) => (
          <ComboboxGroup items={group.items} key={group.label}>
            <ComboboxLabel>{group.label}</ComboboxLabel>
            <ComboboxCollection>
              {(item: Framework) => (
                <ComboboxItem key={item.value} value={item}>
                  {item.label}
                </ComboboxItem>
              )}
            </ComboboxCollection>
            <ComboboxSeparator data-testid='combobox-separator' />
          </ComboboxGroup>
        )}
      </ComboboxList>
    </ComboboxContent>
  </Combobox>
);

const TestChipsCombobox = ({
  onValueChange,
}: {
  readonly onValueChange: (value: string[]) => void;
}) => {
  const anchorRef = useComboboxAnchor();
  const [value, setValue] = useState<string[]>(['a', 'b']);
  return (
    <Combobox
      items={['a', 'b', 'c']}
      multiple
      onValueChange={(next: string[]) => {
        setValue(next);
        onValueChange(next);
      }}
      open
      value={value}
    >
      <ComboboxChips data-testid='chips' ref={anchorRef}>
        {value.map(v => (
          <ComboboxChip data-testid={`chip-${v}`} key={v}>
            {v}
          </ComboboxChip>
        ))}
        <ComboboxChip data-testid='chip-pinned' showRemove={false}>
          pinned
        </ComboboxChip>
        <ComboboxChipsInput placeholder='Add another' />
      </ComboboxChips>
      <ComboboxContent
        align='end'
        alignOffset={8}
        anchor={anchorRef}
        data-testid='combobox-content'
        side='top'
        sideOffset={10}
      >
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
};

describe('Combobox', () => {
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

  it('renders the value placeholder as a bare text node, and the group labels', () => {
    render(<GroupedCombobox />);
    expect(screen.getByText('Pick a framework')).toBeInTheDocument();
    expect(screen.getByText('React')).toHaveAttribute('data-slot', 'combobox-label');
    expect(screen.getByText('Svelte')).toHaveAttribute('data-slot', 'combobox-label');
  });

  it('renders every option, a separator between groups and the empty slot', () => {
    render(<GroupedCombobox />);
    expect(screen.getAllByRole('option')).toHaveLength(3);
    expect(
      screen
        .getAllByTestId('combobox-separator')
        .map(separator => separator.getAttribute('data-slot')),
    ).toStrictEqual(['combobox-separator', 'combobox-separator']);
    expect(screen.getByRole('status')).toHaveAttribute('data-slot', 'combobox-empty');
  });

  it('renders the built-in trigger and an un-anchored popup when neither is configured', () => {
    render(<GroupedCombobox />);
    expect(screen.getByRole('button', { expanded: true, hidden: true })).toHaveAttribute(
      'aria-haspopup',
      'listbox',
    );
    expect(screen.getByTestId('combobox-content')).toHaveAttribute('data-chips', 'false');
  });

  it('reports the picked item on selection', () => {
    const onValueChange = vi.fn();
    render(<GroupedCombobox onValueChange={onValueChange} />);

    fireEvent.click(screen.getByRole('option', { name: 'Next.js' }));

    expect(onValueChange).toHaveBeenCalledWith(
      expect.objectContaining({ value: 'next' }),
      expect.anything(),
    );
  });

  it('hides the built-in trigger when asked', () => {
    render(
      <Combobox items={['a']}>
        <ComboboxInput placeholder='Search...' showTrigger={false} />
      </Combobox>,
    );

    expect(screen.queryByRole('button', { hidden: true })).not.toBeInTheDocument();
  });

  it('shows a clear affordance once something is picked, and disables the input when asked', () => {
    render(
      <Combobox defaultValue='a' items={['a']}>
        <ComboboxInput disabled placeholder='Search...' showClear />
      </Combobox>,
    );

    expect(screen.getAllByRole('button').map(button => button.getAttribute('data-slot'))).toContain(
      'combobox-clear',
    );
    expect(screen.getByPlaceholderText('Search...')).toBeDisabled();
  });

  it('renders the chips and their input', () => {
    render(<TestChipsCombobox onValueChange={vi.fn()} />);
    expect(screen.getByTestId('chips')).toHaveAttribute('data-slot', 'combobox-chips');
    expect(
      screen.getAllByTestId(/^chip-/).map(chip => chip.getAttribute('data-slot')),
    ).toStrictEqual(['combobox-chip', 'combobox-chip', 'combobox-chip']);
    expect(screen.getByPlaceholderText('Add another')).toHaveAttribute(
      'data-slot',
      'combobox-chip-input',
    );
  });

  it('puts a remove button on every chip not opted out', () => {
    render(<TestChipsCombobox onValueChange={vi.fn()} />);
    expect(
      within(screen.getByTestId('chip-a')).getByRole('button', { hidden: true }),
    ).toHaveAttribute('data-slot', 'combobox-chip-remove');
    expect(
      within(screen.getByTestId('chip-b')).getByRole('button', { hidden: true }),
    ).toHaveAttribute('data-slot', 'combobox-chip-remove');
    expect(
      within(screen.getByTestId('chip-pinned')).queryByRole('button', { hidden: true }),
    ).not.toBeInTheDocument();
  });

  it('anchors the popup to the chips container', () => {
    render(<TestChipsCombobox onValueChange={vi.fn()} />);
    expect(screen.getByTestId('combobox-content')).toHaveAttribute('data-chips', 'true');
  });

  it('reports the remaining values when a chip is removed', () => {
    const onValueChange = vi.fn();
    render(<TestChipsCombobox onValueChange={onValueChange} />);
    fireEvent.click(within(screen.getByTestId('chip-a')).getByRole('button', { hidden: true }));
    expect(onValueChange).toHaveBeenCalledWith(['b']);
  });
});
