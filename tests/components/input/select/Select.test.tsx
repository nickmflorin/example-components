import type { ComponentProps, ReactElement } from 'react';

import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import type { SelectBaseProps } from '../../../../src/components/input/select/Select';
import type { SelectItemContent } from '../../../../src/components/input/select/types';

import { PressableClasses } from '../../../../src/components/buttons/style/press';
import { useSelectRoot } from '../../../../src/components/input/select/context';
import { useSelect } from '../../../../src/components/input/select/hooks/use-select';
import { Select } from '../../../../src/components/input/select/Select';
import { SelectButtonTrigger } from '../../../../src/components/input/select/SelectButtonTrigger';
import { SelectChipsTrigger } from '../../../../src/components/input/select/SelectChipsTrigger';
import { SelectRootTrigger } from '../../../../src/components/input/select/SelectRootTrigger';
import { markSelectTrigger } from '../../../../src/components/input/select/trigger-marker';
import { SelectMode } from '../../../../src/components/input/select/types';

interface Fruit {
  readonly id: string;
  readonly name: string;
}

const apple: Fruit = { id: 'apple', name: 'Apple' };
const banana: Fruit = { id: 'banana', name: 'Banana' };
const cherry: Fruit = { id: 'cherry', name: 'Cherry' };
const Fruits: readonly Fruit[] = [apple, banana, cherry];

const getItemLabel = (fruit: Fruit): string => fruit.name;
const getItemValue = (fruit: Fruit): string => fruit.id;

type FruitSelectProps<Mode extends SelectMode> = Omit<
  SelectBaseProps<Mode, Fruit>,
  'getItemLabel' | 'getItemValue' | 'items' | 'mode'
> &
  SelectItemContent<Fruit> & { readonly items?: readonly Fruit[] };

const SingleFruitSelect = ({ items = Fruits, ...props }: FruitSelectProps<SelectMode.Single>) => (
  <Select
    {...props}
    getItemLabel={getItemLabel}
    getItemValue={getItemValue}
    items={items}
    mode={SelectMode.Single}
  />
);

const NullableFruitSelect = ({
  items = Fruits,
  ...props
}: FruitSelectProps<SelectMode.SingleNullable>) => (
  <Select
    {...props}
    getItemLabel={getItemLabel}
    getItemValue={getItemValue}
    items={items}
    mode={SelectMode.SingleNullable}
  />
);

const MultiFruitSelect = ({ items = Fruits, ...props }: FruitSelectProps<SelectMode.Multi>) => (
  <Select
    {...props}
    getItemLabel={getItemLabel}
    getItemValue={getItemValue}
    items={items}
    mode={SelectMode.Multi}
  />
);

interface CountingTriggerProps {
  readonly onRender: () => void;
}

const CountingTrigger = ({ onRender }: CountingTriggerProps) => {
  const { valueContent } = useSelectRoot();
  onRender();
  return <SelectRootTrigger>{valueContent}</SelectRootTrigger>;
};

markSelectTrigger(CountingTrigger);

const UnmarkedTrigger = (props: ComponentProps<'button'>) => (
  <button {...props} type='button'>
    Unmarked trigger
  </button>
);

const stubLayoutApis = (): void => {
  Element.prototype.scrollIntoView = vi.fn();
  Element.prototype.hasPointerCapture = vi.fn(() => false);
  Element.prototype.releasePointerCapture = vi.fn();
  global.ResizeObserver = class {
    disconnect = vi.fn();
    observe = vi.fn();
    unobserve = vi.fn();
  };
};

describe('Select closing on a choice', () => {
  beforeAll(stubLayoutApis);

  it('closes after a choice in single mode and reports it', async () => {
    expect.hasAssertions();
    const onChange = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <SingleFruitSelect
        defaultValue={apple.id}
        isDefaultOpen
        onChange={onChange}
        onOpenChange={onOpenChange}
      />,
    );
    await userEvent.click(screen.getByRole('option', { name: 'Banana' }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith(banana.id, banana, expect.anything());
    await waitFor(() => {
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('renders an item its isItemDisabled marks disabled, and never chooses it', async () => {
    expect.hasAssertions();
    const onChange = vi.fn();
    render(
      <SingleFruitSelect
        defaultValue={apple.id}
        isDefaultOpen
        isItemDisabled={fruit => fruit.id === banana.id}
        onChange={onChange}
      />,
    );
    expect(screen.getByRole('option', { name: 'Banana' })).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('option', { name: 'Cherry' })).not.toHaveAttribute('aria-disabled');
    await userEvent.click(screen.getByRole('option', { name: 'Banana' }));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('keeps the selected item when it is chosen again in single mode', async () => {
    expect.hasAssertions();
    const onChange = vi.fn();
    render(<SingleFruitSelect defaultValue={apple.id} isDefaultOpen onChange={onChange} />);
    await userEvent.click(screen.getByRole('option', { name: 'Apple' }));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('combobox')).toHaveTextContent('Apple');
  });

  it('keeps the selected item and closes on choosing it again when nullable', async () => {
    expect.hasAssertions();
    const onChange = vi.fn();
    render(<NullableFruitSelect defaultValue={apple.id} isDefaultOpen onChange={onChange} />);
    await userEvent.click(screen.getByRole('option', { name: 'Apple' }));
    expect(onChange).not.toHaveBeenCalled();
    await waitFor(() => {
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });
    expect(screen.getByRole('combobox')).toHaveTextContent('Apple');
  });

  it('stays open after a choice in multi mode and toggles membership', async () => {
    expect.hasAssertions();
    const onChange = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <MultiFruitSelect
        defaultValue={[apple.id]}
        isDefaultOpen
        onChange={onChange}
        onOpenChange={onOpenChange}
      />,
    );
    await userEvent.click(screen.getByRole('option', { name: 'Banana' }));
    expect(onChange).toHaveBeenLastCalledWith(
      [apple.id, banana.id],
      [apple, banana],
      expect.anything(),
    );
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('option', { name: 'Apple' }));
    expect(onChange).toHaveBeenLastCalledWith([banana.id], [banana], expect.anything());
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('closes after a choice in multi mode when shouldCloseOnChoice is true', async () => {
    expect.hasAssertions();
    render(<MultiFruitSelect isDefaultOpen shouldCloseOnChoice />);
    await userEvent.click(screen.getByRole('option', { name: 'Banana' }));
    await waitFor(() => {
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });
  });

  it('stays open after a choice in single mode when shouldCloseOnChoice is false', async () => {
    expect.hasAssertions();
    const onChange = vi.fn();
    render(
      <SingleFruitSelect
        defaultValue={apple.id}
        isDefaultOpen
        onChange={onChange}
        shouldCloseOnChoice={false}
      />,
    );
    await userEvent.click(screen.getByRole('option', { name: 'Banana' }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith(banana.id, banana, expect.anything());
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('follows a controlled value instead of its own choice', async () => {
    expect.hasAssertions();
    const onChange = vi.fn();
    render(<SingleFruitSelect isDefaultOpen onChange={onChange} value={apple.id} />);
    await userEvent.click(screen.getByRole('option', { name: 'Cherry' }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith(cherry.id, cherry, expect.anything());
    expect(screen.getByRole('combobox')).toHaveTextContent('Apple');
  });
});

describe('Select change values and models', () => {
  beforeAll(stubLayoutApis);

  it('hands onChange the ids and the matching models in the same order in multi mode', async () => {
    expect.hasAssertions();
    const onChange = vi.fn();
    render(<MultiFruitSelect defaultValue={[cherry.id]} isDefaultOpen onChange={onChange} />);
    await userEvent.click(screen.getByRole('option', { name: 'Apple' }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith(
      [cherry.id, apple.id],
      [cherry, apple],
      expect.anything(),
    );
  });

  it('labels a controlled id whose model left the items after it was chosen', async () => {
    expect.hasAssertions();
    const { rerender } = render(<SingleFruitSelect isDefaultOpen value={apple.id} />);
    await userEvent.click(screen.getByRole('option', { name: 'Cherry' }));
    rerender(<SingleFruitSelect items={[apple, banana]} value={cherry.id} />);
    expect(screen.getByRole('combobox')).toHaveTextContent('Cherry');
  });

  it('shows the placeholder for a controlled id no item or earlier choice carries', () => {
    render(<SingleFruitSelect placeholder='Pick a fruit' value='durian' />);
    expect(screen.getByRole('combobox')).toHaveTextContent('Pick a fruit');
  });

  it('labels a controlled id no item or earlier choice carries through getItemForValue', () => {
    render(
      <SingleFruitSelect
        getItemForValue={id => ({ id, name: 'Durian' })}
        placeholder='Pick a fruit'
        value='durian'
      />,
    );
    expect(screen.getByRole('combobox')).toHaveTextContent('Durian');
  });
});

describe('Select row marks', () => {
  beforeAll(stubLayoutApis);

  it('marks the selected row with a trailing check and a tint in single mode', () => {
    render(<SingleFruitSelect defaultValue={apple.id} isDefaultOpen />);
    const selected = screen.getByRole('option', { name: 'Apple' });
    expect(selected).toHaveAttribute('aria-selected', 'true');
    expect(selected).toContainHTML('lucide-check');
    expect(selected).toContainHTML('col-start-2');
    expect(selected).toHaveClass('bg-primary/10');
  });

  it('leaves an unselected row without a check or a tint in single mode', () => {
    render(<SingleFruitSelect defaultValue={apple.id} isDefaultOpen />);
    expect(screen.getByRole('option', { name: 'Banana' })).not.toContainHTML('lucide-check');
    expect(screen.getByRole('option', { name: 'Banana' })).not.toHaveClass('bg-primary/10');
  });

  it('puts a leading checkbox on every row in multi mode', () => {
    render(<MultiFruitSelect defaultValue={[apple.id]} isDefaultOpen />);
    expect(screen.getByRole('option', { name: 'Apple' })).toContainHTML('col-end-1');
    expect(screen.getByRole('option', { name: 'Apple' })).toContainHTML('lucide-check');
    expect(screen.getByRole('option', { name: 'Banana' })).toContainHTML('col-end-1');
    expect(screen.getByRole('option', { name: 'Banana' })).not.toContainHTML('lucide-check');
  });

  it('leaves the selected row without a tint when isSelectedTinted is false', () => {
    render(<SingleFruitSelect defaultValue={apple.id} isDefaultOpen isSelectedTinted={false} />);
    expect(screen.getByRole('option', { name: 'Apple' })).not.toHaveClass('bg-primary/10');
  });
});

describe('Select triggers', () => {
  beforeAll(stubLayoutApis);

  it('shows the placeholder on the default input trigger when nothing is selected', () => {
    render(<SingleFruitSelect placeholder='Pick a fruit' />);
    expect(screen.getByRole('combobox')).toHaveTextContent('Pick a fruit');
  });

  it('shows the selected label on the default input trigger', () => {
    render(<SingleFruitSelect defaultValue={banana.id} placeholder='Pick a fruit' />);
    expect(screen.getByRole('combobox')).toHaveTextContent('Banana');
    expect(screen.getByRole('combobox')).not.toHaveTextContent('Pick a fruit');
  });

  it('draws the default trigger on the input surface', () => {
    render(<SingleFruitSelect placeholder='Pick a fruit' />);
    expect(screen.getByRole('combobox')).toHaveClass('outline-border');
  });

  it('joins the labels of a multi selection on the input trigger', () => {
    render(<MultiFruitSelect defaultValue={[apple.id, cherry.id]} placeholder='Pick fruits' />);
    expect(screen.getByRole('combobox')).toHaveTextContent('Apple, Cherry');
  });

  it('renders the selection through renderValue when given', () => {
    render(
      <MultiFruitSelect
        defaultValue={[apple.id, cherry.id]}
        renderValue={items => `${items.length} fruits`}
      />,
    );
    expect(screen.getByRole('combobox')).toHaveTextContent('2 fruits');
  });

  it('renders the root renderValue output on the button trigger when something is selected', () => {
    render(
      <MultiFruitSelect
        defaultValue={[apple.id, cherry.id]}
        renderValue={items => `${items.length} fruits`}
      >
        <SelectButtonTrigger />
      </MultiFruitSelect>,
    );
    expect(screen.getByRole('combobox')).toHaveTextContent('2 fruits');
  });

  it('renders a dropdown button for trigger button', () => {
    render(
      <SingleFruitSelect placeholder='Pick a fruit'>
        <SelectButtonTrigger />
      </SingleFruitSelect>,
    );
    const trigger = screen.getByRole('combobox');
    expect(trigger).toHaveTextContent('Pick a fruit');
    expect(trigger).toHaveAttribute('data-slot', 'button');
    expect(trigger).not.toHaveClass('outline-border');
  });

  it('shows the selected label on the button trigger', () => {
    render(
      <SingleFruitSelect defaultValue={cherry.id} placeholder='Pick a fruit'>
        <SelectButtonTrigger />
      </SingleFruitSelect>,
    );
    expect(screen.getByRole('combobox')).toHaveTextContent('Cherry');
  });

  it('opens the list from an element child and renders that element', async () => {
    expect.hasAssertions();
    render(
      <SingleFruitSelect>
        <button type='button'>Custom trigger</button>
      </SingleFruitSelect>,
    );
    const trigger = screen.getByRole('combobox');
    expect(trigger).toHaveTextContent('Custom trigger');
    await userEvent.click(trigger);
    expect(await screen.findByRole('listbox')).toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(3);
  });

  it('renders the input trigger when it has no children', () => {
    render(<SingleFruitSelect defaultValue={banana.id} />);
    expect(screen.getByRole('combobox')).toHaveClass('outline-border');
    expect(screen.getByRole('combobox')).toHaveTextContent('Banana');
  });

  it('hands a render-prop child the selected items and the open state', async () => {
    expect.hasAssertions();
    render(
      <MultiFruitSelect defaultValue={[apple.id, cherry.id]}>
        {({ isOpen, selectedItems }) => (
          <button type='button'>
            {`${selectedItems.map(getItemLabel).join('+')} ${isOpen ? 'open' : 'closed'}`}
          </button>
        )}
      </MultiFruitSelect>,
    );
    const trigger = screen.getByRole('combobox');
    expect(trigger).toHaveTextContent('Apple+Cherry closed');
    await userEvent.click(trigger);
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toHaveTextContent('Apple+Cherry open');
    });
  });

  it('empties a multi select and reports [] when a render-prop child clears', async () => {
    expect.hasAssertions();
    const onChange = vi.fn();
    render(
      <MultiFruitSelect defaultValue={[apple.id, banana.id]} onChange={onChange}>
        {({ clear, selectedItems }) => (
          <button onClick={clear} type='button'>
            {`Clear ${selectedItems.length}`}
          </button>
        )}
      </MultiFruitSelect>,
    );
    const trigger = screen.getByRole('combobox');
    expect(trigger).toHaveTextContent('Clear 2');
    await userEvent.click(trigger);
    expect(onChange).toHaveBeenCalledExactlyOnceWith([], [], null);
    expect(screen.getByRole('combobox')).toHaveTextContent('Clear 0');
  });

  it('lets a custom trigger read the selection through the render function', async () => {
    expect.hasAssertions();

    render(
      <SingleFruitSelect defaultValue={cherry.id}>
        {({ selectedItems }) => (
          <button type='button'>{`Chosen ${selectedItems.map(getItemLabel).join()}`}</button>
        )}
      </SingleFruitSelect>,
    );
    const trigger = screen.getByRole('combobox');
    expect(trigger).toHaveTextContent('Chosen Cherry');
    await userEvent.click(trigger);
    expect(await screen.findByRole('listbox')).toBeInTheDocument();
  });

  it('wraps an unmarked component trigger as the trigger and adds the panel search', async () => {
    expect.hasAssertions();
    render(
      <SingleFruitSelect isSearchable searchPlaceholder='Search fruits'>
        <UnmarkedTrigger />
      </SingleFruitSelect>,
    );
    const trigger = screen.getByRole('combobox');
    expect(trigger).toHaveTextContent('Unmarked trigger');
    await userEvent.click(trigger);
    expect(await screen.findByRole('listbox')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Search fruits')).toBeInTheDocument();
  });

  it('renders a chip for each selected item', () => {
    render(
      <MultiFruitSelect defaultValue={[apple.id, banana.id]} isSearchable>
        <SelectChipsTrigger />
      </MultiFruitSelect>,
    );
    expect(screen.getByText('Apple')).toBeInTheDocument();
    expect(screen.getByText('Banana')).toBeInTheDocument();
    expect(screen.queryByText('Cherry')).not.toBeInTheDocument();
  });

  it('removes an item through its chip', async () => {
    expect.hasAssertions();
    const onChange = vi.fn();
    render(
      <MultiFruitSelect defaultValue={[apple.id, banana.id]} isSearchable onChange={onChange}>
        <SelectChipsTrigger chipRemoveLabel='Remove' />
      </MultiFruitSelect>,
    );
    await userEvent.click(screen.getAllByRole('button', { name: 'Remove' })[0]);
    expect(onChange).toHaveBeenCalledExactlyOnceWith([banana.id], [banana], expect.anything());
    expect(screen.queryByText('Apple')).not.toBeInTheDocument();
    expect(screen.getByText('Banana')).toBeInTheDocument();
  });

  it.each<[string, ReactElement]>([
    ['the input trigger', <SingleFruitSelect key='input' placeholder='Pick a fruit' />],
    [
      'the button trigger',
      <SingleFruitSelect key='button' placeholder='Pick a fruit'>
        <SelectButtonTrigger />
      </SingleFruitSelect>,
    ],
  ])('leaves the press classes off %s', (_label, select) => {
    render(select);
    const trigger = screen.getByRole('combobox');
    expect(
      PressableClasses.split(' ').filter(token => trigger.classList.contains(token)),
    ).toStrictEqual([]);
  });
});

const getItemDescription = (fruit: Fruit): string => `About the ${fruit.id}`;

describe('Select row sizing and description', () => {
  beforeAll(stubLayoutApis);

  it('renders each description under its item label in the open list', () => {
    render(<SingleFruitSelect getItemDescription={getItemDescription} isDefaultOpen />);
    for (const fruit of Fruits) {
      const option = screen.getByRole('option', { name: new RegExp(fruit.name) });
      expect(option).toHaveTextContent(fruit.name);
      expect(within(option).getByText(getItemDescription(fruit))).toBeInTheDocument();
    }
  });

  it('renders no description when getItemDescription is not given', () => {
    render(<SingleFruitSelect isDefaultOpen />);
    expect(screen.getByRole('option', { name: 'Apple' })).toHaveTextContent(/^Apple$/);
  });

  it.each<[string, string, boolean]>([
    ['a letter only the description holds', 'z', false],
    ['the first letter of the label', 'c', true],
  ])('matches keyboard typeahead on the label alone for %s', async (_title, key, isHighlighted) => {
    expect.hasAssertions();
    render(
      <SingleFruitSelect
        getItemDescription={fruit => (fruit.id === cherry.id ? 'Zesty and tart' : '')}
        isDefaultOpen
      />,
    );
    screen.getByRole('option', { name: 'Apple' }).focus();
    await userEvent.keyboard(key);
    await waitFor(() => {
      expect(screen.getByRole('option', { name: /Cherry/ }).hasAttribute('data-highlighted')).toBe(
        isHighlighted,
      );
    });
  });

  it('sets minItemHeight as the minimum height of every row', () => {
    render(<SingleFruitSelect isDefaultOpen minItemHeight={44} />);
    for (const option of screen.getAllByRole('option')) {
      expect(option).toHaveStyle({ minHeight: '44px' });
    }
  });

  it('sets a numeric itemHeight as the height of every row', () => {
    render(<SingleFruitSelect isDefaultOpen itemHeight={36} />);
    for (const option of screen.getAllByRole('option')) {
      expect(option).toHaveStyle({ height: '36px' });
    }
  });

  it.each<[string, Partial<ComponentProps<typeof SingleFruitSelect>>]>([
    ['itemHeight is left at its default', {}],
    ['itemHeight is auto', { itemHeight: 'auto' }],
  ])('sets no inline height or minimum height when %s', (_case, props) => {
    render(<SingleFruitSelect {...props} isDefaultOpen />);
    for (const option of screen.getAllByRole('option')) {
      expect(option.style.height).toBe('');
      expect(option.style.minHeight).toBe('');
    }
  });

  it('adds itemClassName to every row', () => {
    render(<SingleFruitSelect isDefaultOpen itemClassName='custom-row' />);
    for (const option of screen.getAllByRole('option')) {
      expect(option).toHaveClass('custom-row');
    }
  });
});

describe('Select item content', () => {
  beforeAll(stubLayoutApis);

  it('sets each row title through getItemTitle and keeps the label on the trigger', () => {
    render(
      <SingleFruitSelect
        defaultValue={cherry.id}
        getItemTitle={fruit => `Fresh ${fruit.name}`}
        isDefaultOpen
      />,
    );
    expect(screen.getByRole('option', { name: 'Fresh Cherry' })).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveTextContent('Cherry');
  });

  it('puts the getItemIcon result in each row', () => {
    render(
      <SingleFruitSelect
        getItemIcon={fruit => <svg data-testid={`icon-${fruit.id}`} />}
        isDefaultOpen
      />,
    );
    for (const fruit of Fruits) {
      expect(
        within(screen.getByRole('option', { name: fruit.name })).getByTestId(`icon-${fruit.id}`),
      ).toBeInTheDocument();
    }
  });

  it('puts the getItemTrailing result at the end of each row', () => {
    render(<SingleFruitSelect getItemTrailing={fruit => `#${fruit.id}`} isDefaultOpen />);
    for (const fruit of Fruits) {
      expect(
        within(screen.getByRole('option', { name: new RegExp(fruit.name) })).getByText(
          `#${fruit.id}`,
        ),
      ).toBeInTheDocument();
    }
  });

  it('replaces the content region through renderItemContent and keeps the selection mark', () => {
    render(
      <SingleFruitSelect
        defaultValue={apple.id}
        isDefaultOpen
        renderItemContent={fruit => (
          <span data-testid={`region-${fruit.id}`}>{`Region ${fruit.name}`}</span>
        )}
      />,
    );
    const selected = screen.getByRole('option', { name: 'Region Apple' });
    expect(within(selected).getByTestId('region-apple')).toBeInTheDocument();
    expect(selected).toContainHTML('lucide-check');
    expect(screen.getByRole('option', { name: 'Region Banana' })).not.toContainHTML('lucide-check');
    expect(selected).not.toContainHTML('truncate');
  });

  it('still filters the list by the item label when renderItemContent is given', async () => {
    expect.hasAssertions();
    render(
      <SingleFruitSelect
        isDefaultOpen
        isSearchable
        renderItemContent={fruit => <span>{`Region ${fruit.name}`}</span>}
        searchPlaceholder='Search fruits'
      />,
    );
    await userEvent.type(screen.getByPlaceholderText('Search fruits'), 'ban');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    expect(screen.getByRole('option', { name: 'Region Banana' })).toBeInTheDocument();
  });
});

describe('Select search field outline', () => {
  beforeAll(stubLayoutApis);

  it('draws no focus outline, and keeps the hover outline of an input', () => {
    render(<SingleFruitSelect isDefaultOpen isSearchable searchPlaceholder='Search fruits' />);
    const group = screen
      .getAllByRole('group')
      .findLast(candidate => within(candidate).queryByPlaceholderText('Search fruits') !== null);
    expect(group).toBeDefined();
    expect(group).toHaveClass(
      'has-[[data-slot=input-group-control]:focus-visible:not([aria-invalid=true])]:outline-0',
      'not-has-[:focus-visible,[aria-invalid=true],:disabled]:hover:outline-primary/40',
    );
    expect(group).not.toHaveClass(
      'has-[[data-slot=input-group-control]:focus-visible:not([aria-invalid=true])]:' +
        'outline-primary/60',
    );
  });
});

describe('Select parts rendered where they cannot work', () => {
  beforeAll(stubLayoutApis);
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('throws from useSelect when it renders outside a select', () => {
    const OutsideReader = () => {
      useSelect();
      return null;
    };

    expect(() => render(<OutsideReader />)).toThrow('A select part rendered outside a SelectRoot.');
  });

  it('throws from SelectChipsTrigger when its select is not searchable', () => {
    expect(() =>
      render(
        <MultiFruitSelect>
          <SelectChipsTrigger />
        </MultiFruitSelect>,
      ),
    ).toThrow('isSearchable');
  });
});

describe('Select search, loading and empty states', () => {
  beforeAll(stubLayoutApis);

  it('filters the list by label as the reader types', async () => {
    expect.hasAssertions();
    render(<SingleFruitSelect isDefaultOpen isSearchable searchPlaceholder='Search fruits' />);
    expect(screen.getAllByRole('option')).toHaveLength(3);
    await userEvent.type(screen.getByPlaceholderText('Search fruits'), 'ban');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    expect(screen.getByRole('option', { name: 'Banana' })).toBeInTheDocument();
  });

  it('matches the search without regard to case', async () => {
    expect.hasAssertions();
    render(<SingleFruitSelect isDefaultOpen isSearchable searchPlaceholder='Search fruits' />);
    await userEvent.type(screen.getByPlaceholderText('Search fruits'), 'CHER');
    expect(screen.getByRole('option', { name: 'Cherry' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'Apple' })).not.toBeInTheDocument();
  });

  it('keeps every item when filter is null', async () => {
    expect.hasAssertions();
    render(
      <SingleFruitSelect
        filter={null}
        isDefaultOpen
        isSearchable
        searchPlaceholder='Search fruits'
      />,
    );
    await userEvent.type(screen.getByPlaceholderText('Search fruits'), 'ban');
    expect(screen.getAllByRole('option')).toHaveLength(3);
  });

  it('filters with a custom filter function', async () => {
    expect.hasAssertions();
    render(
      <SingleFruitSelect
        filter={(fruit, search) => fruit.id.startsWith(search)}
        isDefaultOpen
        isSearchable
        searchPlaceholder='Search fruits'
      />,
    );
    await userEvent.type(screen.getByPlaceholderText('Search fruits'), 'ch');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    expect(screen.getByRole('option', { name: 'Cherry' })).toBeInTheDocument();
  });

  it('shows the loading content, and not the empty content, while loading with no items', () => {
    render(
      <SingleFruitSelect
        emptyContent='Nothing here'
        isDefaultOpen
        isLoading
        items={[]}
        loadingContent='Loading fruits'
      />,
    );
    expect(screen.getByText('Loading fruits')).toBeInTheDocument();
    expect(screen.queryByText('Nothing here')).not.toBeInTheDocument();
    expect(screen.queryByRole('option')).not.toBeInTheDocument();
  });

  it('shows the empty content when the list is empty and nothing loads', () => {
    render(
      <SingleFruitSelect
        emptyContent='Nothing here'
        isDefaultOpen
        items={[]}
        loadingContent='Loading fruits'
      />,
    );
    expect(screen.getByText('Nothing here')).toBeInTheDocument();
    expect(screen.queryByText('Loading fruits')).not.toBeInTheDocument();
  });

  it('renders no empty row when the list is empty and no empty content is given', () => {
    render(<SingleFruitSelect isDefaultOpen items={[]} />);
    expect(screen.getByRole('listbox')).toHaveTextContent(/^$/);
  });

  it('does not re-render a root-only trigger on a search keystroke', async () => {
    expect.hasAssertions();
    const onRender = vi.fn();
    render(
      <SingleFruitSelect isDefaultOpen isSearchable searchPlaceholder='Search fruits'>
        <CountingTrigger onRender={onRender} />
      </SingleFruitSelect>,
    );
    const search = await screen.findByPlaceholderText('Search fruits');
    const rendersBeforeTyping = onRender.mock.calls.length;
    await userEvent.type(search, 'ban');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    expect(onRender).toHaveBeenCalledTimes(rendersBeforeTyping);
  });

  it('hands a render-function child the search and its setter when searchable', async () => {
    expect.hasAssertions();
    render(
      <SingleFruitSelect isSearchable>
        {state =>
          state.isSearchable ? (
            <button onClick={() => state.setSearch('ban')} type='button'>
              {`Search [${state.search}]`}
            </button>
          ) : (
            <button type='button'>Not searchable</button>
          )
        }
      </SingleFruitSelect>,
    );
    const trigger = screen.getByRole('combobox');
    expect(trigger).toHaveTextContent('Search []');
    await userEvent.click(trigger);
    await waitFor(() => {
      expect(trigger).toHaveTextContent('Search [ban]');
    });
  });

  it('hands a render-function child no search when the select is not searchable', () => {
    render(
      <SingleFruitSelect>
        {state => <button type='button'>{state.isSearchable ? 'Searchable' : 'Plain'}</button>}
      </SingleFruitSelect>,
    );
    expect(screen.getByRole('combobox')).toHaveTextContent('Plain');
  });

  it('keeps showing the items, marked busy, when loading with items present', () => {
    render(
      <SingleFruitSelect
        emptyContent='Nothing here'
        isDefaultOpen
        isLoading
        loadingContent='Loading fruits'
      />,
    );
    expect(screen.getAllByRole('option')).toHaveLength(3);
    expect(screen.getByRole('listbox')).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByText('Loading fruits')).not.toBeInTheDocument();
  });
});
