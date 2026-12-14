import type { FC } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { SidebarItemForm } from '../../../../src/components/navigation/sidebar/types';

import { TooltipProvider } from '../../../../src/components/floating';
import { DropdownMenuContent, DropdownMenuItem } from '../../../../src/components/menus';
import { SidebarItem } from '../../../../src/components/navigation/sidebar/items/SidebarItem';
import { Sidebar } from '../../../../src/components/navigation/sidebar/Sidebar';
import {
  SidebarItemForms,
  SidebarItemOrientation,
  SidebarItemPart,
  SidebarItemVariant,
} from '../../../../src/components/navigation/sidebar/types';

const Glyph: FC = () => <svg data-testid='glyph' />;

const LoadingAttributeName = /loading/i;

const VerticalForm: SidebarItemForm = {
  orientation: SidebarItemOrientation.Vertical,
  parts: [SidebarItemPart.Icon, SidebarItemPart.Label],
};

const LabelOnlyForm: SidebarItemForm = {
  orientation: SidebarItemOrientation.Horizontal,
  parts: [SidebarItemPart.Label],
};

const TestMenuItem: FC = () => (
  <Sidebar defaultValue='library' form={SidebarItemForms.Expanded} width={240}>
    <SidebarItem
      icon={Glyph}
      label='Account'
      menu={
        <DropdownMenuContent>
          <DropdownMenuItem>
            <span>Profile</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      }
      value='account'
    />
  </Sidebar>
);

describe('SidebarItem', () => {
  it('renders a button of type button when it has no href and no render element', () => {
    render(
      <Sidebar form={SidebarItemForms.Expanded} width={240}>
        <SidebarItem icon={Glyph} label='Library' onSelect={vi.fn()} value='library' />
      </Sidebar>,
    );
    const item = screen.getByRole('button', { name: 'Library' });
    expect(item).toHaveAttribute('type', 'button');
    expect(item).toHaveAttribute('data-slot', 'sidebar-item');
    expect(item).toHaveAttribute('data-value', 'library');
  });

  it('renders an anchor carrying the href it is given', () => {
    render(
      <Sidebar form={SidebarItemForms.Expanded} width={240}>
        <SidebarItem href='/library' icon={Glyph} label='Library' value='library' />
      </Sidebar>,
    );
    const item = screen.getByRole('link', { name: 'Library' });
    expect(item).toHaveAttribute('href', '/library');
    expect(item).not.toHaveAttribute('type');
  });

  it('adopts the render element it is given and re-parents its content into it', () => {
    render(
      <Sidebar form={SidebarItemForms.Expanded} width={240}>
        <SidebarItem
          icon={Glyph}
          label='Library'
          render={<span data-testid='adopted'>Old content</span>}
          value='library'
        />
      </Sidebar>,
    );
    const item = screen.getByTestId('adopted');
    expect(item).toHaveAttribute('data-slot', 'sidebar-item');
    expect(item).toHaveTextContent('Library');
    expect(item).not.toHaveTextContent('Old content');
  });

  it("marks the item holding the rail's active value active and the rest inactive", () => {
    render(
      <Sidebar defaultValue='library' form={SidebarItemForms.Expanded} width={240}>
        <SidebarItem href='/library' icon={Glyph} label='Library' value='library' />
        <SidebarItem href='/files' icon={Glyph} label='Files' value='files' />
      </Sidebar>,
    );
    expect(screen.getByRole('link', { name: 'Library' })).toHaveAttribute('data-state', 'active');
    expect(screen.getByRole('link', { name: 'Files' })).toHaveAttribute('data-state', 'inactive');
  });

  it('sets aria-current to page only on the active item of a navigating rail', () => {
    render(
      <Sidebar defaultValue='library' form={SidebarItemForms.Expanded} width={240}>
        <SidebarItem href='/library' icon={Glyph} label='Library' value='library' />
        <SidebarItem href='/files' icon={Glyph} label='Files' value='files' />
      </Sidebar>,
    );
    expect(screen.getByRole('link', { name: 'Library' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Files' })).not.toHaveAttribute('aria-current');
  });

  it('sets no aria-current on the active item of a rail that does not navigate', () => {
    render(
      <Sidebar
        defaultValue='library'
        form={SidebarItemForms.Expanded}
        isNavigation={false}
        width={240}
      >
        <SidebarItem icon={Glyph} label='Library' onSelect={vi.fn()} value='library' />
      </Sidebar>,
    );
    const item = screen.getByRole('button', { name: 'Library' });
    expect(item).toHaveAttribute('data-state', 'active');
    expect(item).not.toHaveAttribute('aria-current');
  });

  it('keeps the active highlight off a button-shaped item clicked on a navigating rail', () => {
    render(
      <Sidebar defaultValue='library' form={SidebarItemForms.Expanded} width={240}>
        <SidebarItem href='/library' icon={Glyph} label='Library' value='library' />
        <SidebarItem icon={Glyph} label='Sign out' onSelect={vi.fn()} value='sign-out' />
      </Sidebar>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(screen.getByRole('button', { name: 'Sign out' })).toHaveAttribute(
      'data-state',
      'inactive',
    );
    expect(screen.getByRole('link', { name: 'Library' })).toHaveAttribute('data-state', 'active');
  });

  it('moves the active highlight optimistically onto an href item that is clicked', () => {
    render(
      <Sidebar defaultValue='library' form={SidebarItemForms.Expanded} width={240}>
        <SidebarItem href='/library' icon={Glyph} label='Library' value='library' />
        <SidebarItem
          href='/files'
          icon={Glyph}
          label='Files'
          onClick={event => event.preventDefault()}
          value='files'
        />
      </Sidebar>,
    );
    fireEvent.click(screen.getByRole('link', { name: 'Files' }));
    expect(screen.getByRole('link', { name: 'Files' })).toHaveAttribute('data-state', 'active');
    expect(screen.getByRole('link', { name: 'Library' })).toHaveAttribute('data-state', 'inactive');
  });

  it('treats an item adopting a render element as a destination on a navigating rail', () => {
    render(
      <Sidebar defaultValue='library' form={SidebarItemForms.Expanded} width={240}>
        <SidebarItem href='/library' icon={Glyph} label='Library' value='library' />
        <SidebarItem
          icon={Glyph}
          label='Files'
          render={<span data-testid='files' />}
          value='files'
        />
      </Sidebar>,
    );
    fireEvent.click(screen.getByText('Files'));
    expect(screen.getByTestId('files')).toHaveAttribute('data-state', 'active');
  });

  it('lets a button-shaped item take the highlight on a rail that does not navigate', () => {
    render(
      <Sidebar form={SidebarItemForms.Expanded} isNavigation={false} width={240}>
        <SidebarItem icon={Glyph} label='Library' onSelect={vi.fn()} value='library' />
      </Sidebar>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Library' }));
    expect(screen.getByRole('button', { name: 'Library' })).toHaveAttribute('data-state', 'active');
  });

  it('reports a click through both onSelect and onClick', () => {
    const onSelect = vi.fn();
    const onClick = vi.fn();
    render(
      <Sidebar form={SidebarItemForms.Expanded} width={240}>
        <SidebarItem
          icon={Glyph}
          label='Library'
          onClick={onClick}
          onSelect={onSelect}
          value='library'
        />
      </Sidebar>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Library' }));
    expect(onSelect).toHaveBeenCalledWith('library', expect.objectContaining({ type: 'click' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('hands onSelect the item it was pressed on', () => {
    const pressed: (HTMLElement | undefined)[] = [];
    render(
      <Sidebar form={SidebarItemForms.Expanded} width={240}>
        <SidebarItem
          icon={Glyph}
          label='Library'
          onSelect={(_value, event) => pressed.push(event?.currentTarget)}
          value='library'
        />
      </Sidebar>,
    );
    const item = screen.getByRole('button', { name: 'Library' });
    fireEvent.click(item);
    expect(pressed).toStrictEqual([item]);
  });

  it.each<[string, SidebarItemForm, readonly string[]]>([
    ['the horizontal form', SidebarItemForms.Expanded, ['px-0.5', 'py-2']],
    ['the vertical form', VerticalForm, ['flex-col', 'justify-center']],
    ['the icon-only form', SidebarItemForms.Slim, ['aspect-square', 'w-full']],
  ])('lays an item out with the geometry of %s', (_label, form, classes) => {
    render(
      <TooltipProvider>
        <Sidebar form={form} width={240}>
          <SidebarItem icon={Glyph} label='Library' onSelect={vi.fn()} value='library' />
        </Sidebar>
      </TooltipProvider>,
    );
    expect(screen.getByRole('button', { name: 'Library' })).toHaveClass(...classes);
  });

  it.each<[string, SidebarItemForm, readonly string[]]>([
    [
      'the horizontal form',
      SidebarItemForms.Expanded,
      ['@min-sidebar/sidebar:px-1', '@min-sidebar-wide/sidebar:px-1.5'],
    ],
    [
      'the vertical form',
      VerticalForm,
      ['@min-sidebar/sidebar:px-1.5', '@min-sidebar-wide/sidebar:px-2'],
    ],
  ])('tightens an item of %s as the rail narrows, on the shared steps', (_label, form, steps) => {
    expect.assertions(1);
    render(
      <TooltipProvider>
        <Sidebar form={form} width={240}>
          <SidebarItem icon={Glyph} label='Library' onSelect={vi.fn()} value='library' />
        </Sidebar>
      </TooltipProvider>,
    );
    expect(screen.getByRole('button', { name: 'Library' })).toHaveClass(...steps);
  });

  it.each<[string, string | undefined, boolean]>([
    ['carrying a description', 'Everything you saved', true],
    ['carrying none, on a rail whose form permits one', undefined, false],
  ])('top-aligns an item %s', (_label, description, isTopAligned) => {
    expect.assertions(1);
    render(
      <TooltipProvider>
        <Sidebar form={SidebarItemForms.Expanded} width={240}>
          <SidebarItem
            description={description}
            icon={Glyph}
            label='Library'
            onSelect={vi.fn()}
            value='library'
          />
        </Sidebar>
      </TooltipProvider>,
    );
    expect(screen.getByRole('button', { name: /Library/ }).className.includes('items-start')).toBe(
      isTopAligned,
    );
  });

  it('holds its height, rather than compressing when the rail runs short of room', () => {
    expect.assertions(1);
    render(
      <TooltipProvider>
        <Sidebar form={SidebarItemForms.Expanded} width={240}>
          <SidebarItem icon={Glyph} label='Library' onSelect={vi.fn()} value='library' />
        </Sidebar>
      </TooltipProvider>,
    );
    expect(screen.getByRole('button', { name: 'Library' })).toHaveClass('shrink-0');
  });

  it('leaves an icon-only item unpadded, so the square it draws is not narrowed', () => {
    expect.assertions(2);
    render(
      <TooltipProvider>
        <Sidebar form={SidebarItemForms.Slim} width={68}>
          <SidebarItem icon={Glyph} label='Library' onSelect={vi.fn()} value='library' />
        </Sidebar>
      </TooltipProvider>,
    );
    const item = screen.getByRole('button', { name: 'Library' });
    expect(item).toHaveClass('p-0');
    expect(item.className).not.toContain('/sidebar:px-');
  });

  it.each<[string, SidebarItemForm, string, string]>([
    ['the vertical form', VerticalForm, 'flex-row', 'flex-col'],
    ['the icon-only form', SidebarItemForms.Slim, 'aspect-video', 'aspect-square'],
  ])('keeps the geometry of %s over a class the item is given', (_label, form, given, kept) => {
    render(
      <TooltipProvider>
        <Sidebar form={form} width={240}>
          <SidebarItem
            className={given}
            icon={Glyph}
            label='Library'
            onSelect={vi.fn()}
            value='library'
          />
        </Sidebar>
      </TooltipProvider>,
    );
    const item = screen.getByRole('button', { name: 'Library' });
    expect(item).toHaveClass(kept);
    expect(item).not.toHaveClass(given);
  });

  it('renders as a navigation item when the rail names no item variant', () => {
    render(
      <Sidebar defaultValue='library' form={SidebarItemForms.Expanded} width={240}>
        <SidebarItem href='/library' icon={Glyph} label='Library' value='library' />
      </Sidebar>,
    );
    expect(screen.getByRole('link', { name: 'Library' })).toHaveClass(
      'data-[state=active]:bg-primary',
      'rounded-md',
    );
  });

  it('draws a menu item with the menu item classes and a hover highlight', () => {
    render(
      <Sidebar form={SidebarItemForms.Expanded} itemVariant={SidebarItemVariant.Menu} width={240}>
        <SidebarItem icon={Glyph} label='Library' onSelect={vi.fn()} value='library' />
      </Sidebar>,
    );
    expect(screen.getByRole('button', { name: 'Library' })).toHaveClass(
      'rounded-sm',
      'text-sm',
      'hover:bg-surface-floating-hover',
      'focus-visible:bg-surface-floating-hover',
    );
  });

  it('gives a menu item no active styling, though it still reports its state', () => {
    render(
      <Sidebar
        defaultValue='library'
        form={SidebarItemForms.Expanded}
        itemVariant={SidebarItemVariant.Menu}
        width={240}
      >
        <SidebarItem href='/library' icon={Glyph} label='Library' value='library' />
      </Sidebar>,
    );
    const item = screen.getByRole('link', { name: 'Library' });
    expect(item).toHaveAttribute('data-state', 'active');
    expect(item.className).not.toContain('data-[state=active]');
    expect(item.className).not.toContain('sidebar-hover');
  });

  it('renders a menu item as the bare icon beside a plain label', () => {
    render(
      <Sidebar form={SidebarItemForms.Expanded} itemVariant={SidebarItemVariant.Menu} width={240}>
        <SidebarItem icon={Glyph} label='Library' onSelect={vi.fn()} value='library' />
      </Sidebar>,
    );
    expect(screen.getByTestId('glyph')).toBeInTheDocument();
    expect(screen.getByText('Library')).toHaveClass('truncate');
  });

  it('draws a menu item of a label-only form without its icon', () => {
    render(
      <Sidebar form={LabelOnlyForm} itemVariant={SidebarItemVariant.Menu} width={240}>
        <SidebarItem icon={Glyph} label='Library' onSelect={vi.fn()} value='library' />
      </Sidebar>,
    );
    expect(screen.queryByTestId('glyph')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Library' })).toBeVisible();
  });

  it('dims a menu item that is aria-disabled', () => {
    render(
      <Sidebar form={SidebarItemForms.Expanded} itemVariant={SidebarItemVariant.Menu} width={240}>
        <SidebarItem
          aria-disabled
          icon={Glyph}
          label='Library'
          onSelect={vi.fn()}
          value='library'
        />
      </Sidebar>,
    );
    expect(screen.getByRole('button', { name: 'Library' })).toHaveClass('aria-disabled:opacity-50');
  });

  it('draws a menu item of the icon-only form as an unpadded square', () => {
    render(
      <TooltipProvider>
        <Sidebar form={SidebarItemForms.Slim} itemVariant={SidebarItemVariant.Menu} width={64}>
          <SidebarItem icon={Glyph} label='Library' onSelect={vi.fn()} value='library' />
        </Sidebar>
      </TooltipProvider>,
    );
    expect(screen.getByRole('button', { name: 'Library' })).toHaveClass(
      'aspect-square',
      'w-full',
      'justify-center',
      'p-0',
    );
  });

  it('stacks the icon above the label of a vertical menu item', () => {
    render(
      <TooltipProvider>
        <Sidebar form={VerticalForm} itemVariant={SidebarItemVariant.Menu} width={240}>
          <SidebarItem icon={Glyph} label='Library' onSelect={vi.fn()} value='library' />
        </Sidebar>
      </TooltipProvider>,
    );
    expect(screen.getByRole('button', { name: 'Library' })).toHaveClass(
      'flex-col',
      'justify-center',
    );
  });

  it(
    "merges the rail's itemClassName ahead of the item's own class, which wins the " + 'conflict',
    () => {
      render(
        <Sidebar form={SidebarItemForms.Expanded} itemClassName='text-xs tracking-wide' width={240}>
          <SidebarItem
            className='text-sm'
            icon={Glyph}
            label='Library'
            onSelect={vi.fn()}
            value='library'
          />
        </Sidebar>,
      );
      const item = screen.getByRole('button', { name: 'Library' });
      expect(item).toHaveClass('tracking-wide', 'text-sm');
      expect(item).not.toHaveClass('text-xs');
    },
  );

  it('reports busy and disabled and swaps its icon for the spinner while loading', () => {
    expect.assertions(4);
    render(
      <Sidebar form={SidebarItemForms.Expanded} width={240}>
        <SidebarItem icon={Glyph} isLoading label='Save' onSelect={vi.fn()} value='save' />
      </Sidebar>,
    );
    const item = screen.getByRole('button', { name: 'Save' });
    expect(item).toHaveAttribute('aria-busy', 'true');
    expect(item).toHaveAttribute('aria-disabled', 'true');
    expect(item).toContainHTML('animate-spin');
    expect(screen.queryByTestId('glyph')).not.toBeInTheDocument();
  });

  it('emits neither busy nor disabled and keeps its icon while idle', () => {
    expect.assertions(4);
    render(
      <Sidebar form={SidebarItemForms.Expanded} width={240}>
        <SidebarItem icon={Glyph} label='Save' onSelect={vi.fn()} value='save' />
      </Sidebar>,
    );
    const item = screen.getByRole('button', { name: 'Save' });
    expect(item).not.toHaveAttribute('aria-busy');
    expect(item).not.toHaveAttribute('aria-disabled');
    expect(item).not.toHaveClass('[&_svg]:animate-spin');
    expect(screen.getByTestId('glyph')).toBeInTheDocument();
  });

  it('calls neither handler and leaves the active item alone when clicked while loading', () => {
    expect.assertions(3);
    const onSelect = vi.fn();
    const onClick = vi.fn();
    render(
      <Sidebar
        defaultValue='other'
        form={SidebarItemForms.Expanded}
        isNavigation={false}
        width={240}
      >
        <SidebarItem icon={Glyph} label='Other' onSelect={vi.fn()} value='other' />
        <SidebarItem
          icon={Glyph}
          isLoading
          label='Save'
          onClick={onClick}
          onSelect={onSelect}
          value='save'
        />
      </Sidebar>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onClick).not.toHaveBeenCalled();
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('data-state', 'inactive');
  });

  it.each<[string, boolean, boolean]>([
    ['prevents the default navigation of a link clicked while loading', true, false],
    ['lets a link navigate when clicked while idle', false, true],
  ])('%s', (_label, isLoading, isNavigationAllowed) => {
    expect.assertions(1);
    render(
      <Sidebar form={SidebarItemForms.Expanded} width={240}>
        <SidebarItem href='#save' icon={Glyph} isLoading={isLoading} label='Save' value='save' />
      </Sidebar>,
    );
    expect(fireEvent.click(screen.getByRole('link', { name: 'Save' }))).toBe(isNavigationAllowed);
  });

  it('keeps the loading flag off the DOM', () => {
    expect.assertions(2);
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    render(
      <Sidebar form={SidebarItemForms.Expanded} width={240}>
        <SidebarItem icon={Glyph} isLoading label='Save' onSelect={vi.fn()} value='save' />
      </Sidebar>,
    );
    const { attributes } = screen.getByRole('button', { name: 'Save' });
    const attributeNames = Array.from(attributes, attribute => attribute.name);
    expect(attributeNames.filter(name => LoadingAttributeName.test(name))).toStrictEqual([]);
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });

  it('does not report a selection through the rail while loading', () => {
    expect.assertions(3);
    const onValueChange = vi.fn();
    render(
      <Sidebar
        form={SidebarItemForms.Expanded}
        items={[
          { icon: Glyph, isLoading: true, label: 'Save', onSelect: vi.fn(), value: 'save' },
          { icon: Glyph, label: 'Other', onSelect: vi.fn(), value: 'other' },
        ]}
        onValueChange={onValueChange}
        width={240}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Other' }));
    expect(onValueChange).toHaveBeenCalledWith('other');
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });

  it('is the button that triggers its menu, inactive while another value is active', () => {
    render(<TestMenuItem />);
    const item = screen.getByRole('button', { name: 'Account' });
    expect(item).toHaveAttribute('type', 'button');
    expect(item).toHaveAttribute('aria-haspopup', 'menu');
    expect(item).toHaveAttribute('aria-expanded', 'false');
    expect(item).toHaveAttribute('data-state', 'inactive');
  });

  it('opens its menu without moving the active value onto itself', () => {
    render(<TestMenuItem />);
    const item = screen.getByRole('button', { name: 'Account' });
    fireEvent.keyDown(item, { key: 'Enter' });
    expect(screen.getByRole('menuitem', { name: 'Profile' })).toBeInTheDocument();
    expect(item).toHaveAttribute('aria-expanded', 'true');
    expect(item).toHaveAttribute('data-state', 'inactive');
  });

  it('reads as current while the active value of the rail is its own', () => {
    render(
      <Sidebar defaultValue='account' form={SidebarItemForms.Expanded} width={240}>
        <SidebarItem icon={Glyph} label='Account' menu={<DropdownMenuContent />} value='account' />
      </Sidebar>,
    );
    const item = screen.getByRole('button', { name: 'Account' });
    expect(item).toHaveAttribute('data-state', 'active');
    expect(item).toHaveAttribute('aria-current', 'page');
  });
});
