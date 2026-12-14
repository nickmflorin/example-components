import type { FC } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { MenuItemSelection } from '../../../../src/components/menus/items';

import {
  ItemHeight,
  markMenuItemPart,
  MenuItemFrame,
  MenuItemPart,
  MenuItemSettingsProvider,
  SelectionMark,
  SelectionMarkSide,
} from '../../../../src/components/menus/items';

const CheckSettings = {
  isSelectedTinted: false,
  selectionMark: SelectionMark.Check,
  selectionMarkSide: SelectionMarkSide.End,
} as const satisfies MenuItemSelection;

const CheckboxSettings = {
  isSelectedTinted: false,
  selectionMark: SelectionMark.Checkbox,
  selectionMarkSide: SelectionMarkSide.Start,
} as const satisfies MenuItemSelection;

const TintedSettings = {
  ...CheckSettings,
  isSelectedTinted: true,
} as const satisfies MenuItemSelection;

const OwnRegion: FC = () => <span data-testid='own-region'>Own region</span>;

markMenuItemPart(OwnRegion, MenuItemPart.Content);

describe('MenuItemFrame without row settings', () => {
  it('renders its content with no selection mark and no tint, selected or not', () => {
    render(
      <>
        <MenuItemFrame data-testid='plain' title='Plain' />
        <MenuItemFrame data-testid='chosen' isSelected title='Chosen' />
      </>,
    );
    expect(screen.getByTestId('plain')).toHaveTextContent('Plain');
    expect(screen.getByTestId('chosen')).not.toContainHTML('lucide-check');
    expect(screen.getByTestId('chosen')).not.toContainHTML('col-start-2');
    expect(screen.getByTestId('chosen')).not.toContainHTML('col-end-1');
    expect(screen.getByTestId('chosen')).not.toHaveClass('bg-primary/10');
  });

  it('sets its text in a medium weight with the taller padding and no inline height', () => {
    render(<MenuItemFrame data-testid='plain' title='Plain' />);
    expect(screen.getByTestId('plain')).toHaveClass('font-medium', 'py-2');
    expect(screen.getByTestId('plain')).not.toHaveAttribute('style');
  });
});

describe('MenuItemFrame with a trailing check', () => {
  it('shows a check at the end of the selected row only', () => {
    render(
      <MenuItemSettingsProvider selection={CheckSettings}>
        <MenuItemFrame data-testid='chosen' isSelected title='Chosen' />
        <MenuItemFrame data-testid='other' title='Other' />
      </MenuItemSettingsProvider>,
    );
    expect(screen.getByTestId('chosen')).toContainHTML('lucide-check');
    expect(screen.getByTestId('chosen')).toContainHTML('col-start-2');
    expect(screen.getByTestId('other')).not.toContainHTML('lucide-check');
    expect(screen.getByTestId('other')).toContainHTML('col-start-2');
  });
});

describe('MenuItemFrame with a leading checkbox', () => {
  it('draws a filled checkbox at the start of the selected row', () => {
    render(
      <MenuItemSettingsProvider selection={CheckboxSettings}>
        <MenuItemFrame data-testid='chosen' isSelected title='Chosen' />
      </MenuItemSettingsProvider>,
    );
    expect(screen.getByTestId('chosen')).toContainHTML('col-end-1');
    expect(screen.getByTestId('chosen')).toContainHTML('text-primary-foreground');
    expect(screen.getByTestId('chosen')).toContainHTML('lucide-check');
  });

  it('draws an empty checkbox on an unselected row', () => {
    render(
      <MenuItemSettingsProvider selection={CheckboxSettings}>
        <MenuItemFrame data-testid='other' title='Other' />
      </MenuItemSettingsProvider>,
    );
    expect(screen.getByTestId('other')).toContainHTML('col-end-1');
    expect(screen.getByTestId('other')).toContainHTML('border-input-border');
    expect(screen.getByTestId('other')).not.toContainHTML('lucide-check');
  });
});

describe('MenuItemFrame selection mark row', () => {
  it.each([
    ['at the end', CheckSettings, 'col-start-2'],
    ['at the start', CheckboxSettings, 'col-end-1'],
  ])('places the mark %s on the first row beside its column class', (_label, settings, side) => {
    render(
      <MenuItemSettingsProvider selection={settings}>
        <MenuItemFrame data-testid='chosen' isSelected title='Chosen' />
      </MenuItemSettingsProvider>,
    );
    expect(screen.getByTestId('chosen')).toContainHTML(`${side} row-start-1`);
  });
});

describe('MenuItemFrame tint', () => {
  it('tints the selected row and not the others when isSelectedTinted is set', () => {
    render(
      <MenuItemSettingsProvider selection={TintedSettings}>
        <MenuItemFrame data-testid='chosen' isSelected title='Chosen' />
        <MenuItemFrame data-testid='other' title='Other' />
      </MenuItemSettingsProvider>,
    );
    expect(screen.getByTestId('chosen')).toHaveClass('bg-primary/10');
    expect(screen.getByTestId('other')).not.toHaveClass('bg-primary/10');
  });

  it('leaves the selected row without a tint when isSelectedTinted is off', () => {
    render(
      <MenuItemSettingsProvider selection={CheckSettings}>
        <MenuItemFrame data-testid='chosen' isSelected title='Chosen' />
      </MenuItemSettingsProvider>,
    );
    expect(screen.getByTestId('chosen')).not.toHaveClass('bg-primary/10');
  });
});

describe('MenuItemFrame structured content', () => {
  it('renders the icon and the description beside and under the truncating title', () => {
    render(
      <MenuItemFrame
        data-testid='row'
        description='Every item you can open'
        icon={<svg data-testid='icon' />}
        title='All'
      />,
    );
    expect(screen.getByText('All')).toHaveClass('truncate');
    expect(screen.getByText('Every item you can open')).toHaveClass(
      'text-xs',
      'font-medium',
      'text-muted-foreground',
    );
    expect(screen.getByTestId('row')).toContainElement(screen.getByTestId('icon'));
  });

  it('renders the trailing content after the title', () => {
    render(<MenuItemFrame data-testid='row' title='All' trailing='12' />);
    expect(screen.getByTestId('row')).toHaveTextContent('All12');
  });

  it('renders no description line where none is given', () => {
    render(<MenuItemFrame data-testid='row' title='All' />);
    expect(screen.getByTestId('row')).toHaveTextContent(/^All$/);
    expect(screen.getByTestId('row')).not.toContainHTML('text-muted-foreground');
  });

  it('holds its content in one content region', () => {
    render(<MenuItemFrame data-testid='row' title='Free' />);
    expect(screen.getByTestId('row')).toContainHTML('data-slot="menu-item-content"');
  });
});

describe('MenuItemFrame replaced content', () => {
  it('renders the given element in the content region and truncates nothing', () => {
    render(
      <MenuItemFrame data-testid='row'>
        <span data-testid='region'>Whole region</span>
      </MenuItemFrame>,
    );
    expect(screen.getByTestId('row')).toContainElement(screen.getByTestId('region'));
    expect(screen.getByTestId('row')).toContainHTML('data-slot="menu-item-content"');
    expect(screen.getByTestId('row')).not.toContainHTML('truncate');
  });

  it('renders a region marked as the content as it is given, without wrapping it again', () => {
    render(
      <MenuItemFrame data-testid='row'>
        <OwnRegion />
      </MenuItemFrame>,
    );
    expect(screen.getByTestId('row')).toContainElement(screen.getByTestId('own-region'));
    expect(screen.getByTestId('row')).not.toContainHTML('data-slot="menu-item-content"');
  });

  it('keeps the selection mark beside the replaced region', () => {
    render(
      <MenuItemSettingsProvider selection={CheckSettings}>
        <MenuItemFrame data-testid='row' isSelected>
          <span data-testid='region'>Whole region</span>
        </MenuItemFrame>
      </MenuItemSettingsProvider>,
    );
    expect(screen.getByTestId('row')).toContainElement(screen.getByTestId('region'));
    expect(screen.getByTestId('row')).toContainHTML('lucide-check');
    expect(screen.getByTestId('row')).toContainHTML('col-start-2');
  });
});

describe('MenuItemFrame layout and root element', () => {
  it('lays its content and mark out on a grid with one shrinkable track', () => {
    render(<MenuItemFrame data-testid='row' title='Row' />);
    expect(screen.getByTestId('row')).toHaveClass('grid', 'grid-cols-[minmax(0,1fr)]');
  });

  it('puts the row on the element given as render, with its content inside', () => {
    render(<MenuItemFrame render={<a href='/items'>Items</a>} title='Items' />);
    const link = screen.getByRole('link', { name: 'Items' });
    expect(link).toHaveAttribute('data-slot', 'menu-item');
    expect(link).toHaveClass('grid');
  });
});

describe('MenuItemFrame height and classes', () => {
  it('takes the minimum height from the nearest layer', () => {
    render(
      <MenuItemSettingsProvider minItemHeight={32}>
        <MenuItemSettingsProvider minItemHeight={40}>
          <MenuItemFrame data-testid='inner' title='Inner' />
          <MenuItemFrame data-testid='own' minHeight={48} title='Own' />
        </MenuItemSettingsProvider>
      </MenuItemSettingsProvider>,
    );
    expect(screen.getByTestId('inner')).toHaveStyle({ minHeight: '40px' });
    expect(screen.getByTestId('own')).toHaveStyle({ minHeight: '48px' });
  });

  it('takes the height from the nearest layer, and sets none where that layer says auto', () => {
    render(
      <MenuItemSettingsProvider itemHeight={36}>
        <MenuItemFrame data-testid='inherited' title='Inherited' />
        <MenuItemFrame data-testid='own' height={44} title='Own' />
        <MenuItemFrame data-testid='auto' height={ItemHeight.Auto} title='Auto' />
      </MenuItemSettingsProvider>,
    );
    expect(screen.getByTestId('inherited')).toHaveStyle({ height: '36px' });
    expect(screen.getByTestId('own')).toHaveStyle({ height: '44px' });
    expect(screen.getByTestId('auto')).not.toHaveAttribute('style');
  });

  it('keeps an outer layer setting that the inner layer leaves unset', () => {
    render(
      <MenuItemSettingsProvider itemHeight={36}>
        <MenuItemSettingsProvider selection={CheckSettings}>
          <MenuItemFrame data-testid='row' title='Row' />
        </MenuItemSettingsProvider>
      </MenuItemSettingsProvider>,
    );
    expect(screen.getByTestId('row')).toHaveStyle({ height: '36px' });
    expect(screen.getByTestId('row')).toContainHTML('col-start-2');
  });

  it('puts the layer classes on each row, and lets the row className win', () => {
    render(
      <MenuItemSettingsProvider itemClassName='px-4'>
        <MenuItemFrame data-testid='layer' title='Layer' />
        <MenuItemFrame className='px-6' data-testid='own' title='Own' />
      </MenuItemSettingsProvider>,
    );
    expect(screen.getByTestId('layer')).toHaveClass('px-4');
    expect(screen.getByTestId('own')).toHaveClass('px-6');
    expect(screen.getByTestId('own')).not.toHaveClass('px-4');
  });
});
