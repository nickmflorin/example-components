import type { FC } from 'react';

import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import type { TabMenuEntry } from '../../../../src/components/navigation/tabs/types';

import { TabsContext } from '../../../../src/components/navigation/tabs/context';
import { TabCollapsedMenu } from '../../../../src/components/navigation/tabs/TabCollapsedMenu';

const Select = vi.fn<(value: string) => void>();

const IconSizeClass = /\[&(?:amp;)?(?:>|&gt;)svg\]:size-\[13px\]/;

const OnSelectBeta = vi.fn();

const Entries: readonly TabMenuEntry[] = [
  { icon: <svg data-testid='icon-alpha' />, label: 'Alpha', onSelect: vi.fn(), value: 'alpha' },
  { icon: <svg data-testid='icon-beta' />, label: 'Beta', onSelect: OnSelectBeta, value: 'beta' },
  {
    href: '#gamma',
    icon: <svg data-testid='icon-gamma' />,
    label: 'Gamma',
    onSelect: vi.fn(),
    value: 'gamma',
  },
];

interface TestCollapsedMenuProps {
  readonly activeValue?: null | string;
  readonly isCompact?: boolean;
  readonly isNavigation?: boolean;
}

const TestCollapsedMenu: FC<TestCollapsedMenuProps> = ({
  activeValue = null,
  isCompact = false,
  isNavigation = false,
}) => (
  <TabsContext
    value={{
      activeValue,
      hasIndicator: false,
      iconPlacement: 'collapsed-menu',
      isActiveOutlined: false,
      isCompact,
      isEqual: false,
      isIconOnly: false,
      isNavigation,
      labelsByValue: new Map(),
      longestLabelLength: undefined,
      select: Select,
    }}
  >
    <TabCollapsedMenu label='Menu' tabs={Entries} />
  </TabsContext>
);

const openMenu = (): void => {
  fireEvent.keyDown(screen.getByRole('tab'), { key: 'Enter' });
};

describe('TabCollapsedMenu', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
    Element.prototype.hasPointerCapture = vi.fn(() => false);
    Element.prototype.releasePointerCapture = vi.fn();
  });

  beforeEach(() => {
    Select.mockClear();
    OnSelectBeta.mockClear();
  });

  describe('the trigger', () => {
    it('carries the tab role and the data attributes the strip looks for', () => {
      render(<TestCollapsedMenu activeValue='beta' />);
      const trigger = screen.getByRole('tab');
      expect(trigger).toHaveAttribute('data-slot', 'tab');
      expect(trigger).toHaveAttribute('data-strip-collapsed');
      expect(trigger).toHaveAttribute('aria-selected', 'true');
    });

    it('carries neither a value nor a tab state, so the indicator never draws over it', () => {
      render(<TestCollapsedMenu activeValue='beta' />);
      const trigger = screen.getByRole('tab');
      expect(trigger).not.toHaveAttribute('data-value');
      expect(['active', 'inactive']).not.toContain(trigger.getAttribute('data-state'));
    });

    it('is selected only while a listed tab is active', () => {
      render(<TestCollapsedMenu />);
      expect(screen.getByRole('tab')).toHaveAttribute('aria-selected', 'false');
    });

    it.each<[string, boolean, string]>([
      ['regular', false, 'px-4'],
      ['compact', true, 'px-3'],
    ])('takes the %s horizontal padding and the input row height', (_case, isCompact, padding) => {
      render(<TestCollapsedMenu isCompact={isCompact} />);
      const trigger = screen.getByRole('tab');
      expect(trigger).toHaveClass(padding, 'h-control-md', 'leading-5', 'text-foreground');
      expect(trigger.className.split(' ').some(token => token.startsWith('py-'))).toBe(false);
    });

    it('sets its label in regular weight, as an input sets its text', () => {
      render(<TestCollapsedMenu activeValue='beta' />);
      expect(screen.getByRole('tab').className).not.toContain('font-semibold');
    });

    it('presses in on activation, as every pressable control does', () => {
      render(<TestCollapsedMenu />);
      expect(screen.getByRole('tab')).toHaveClass(
        '[&:not([aria-haspopup])]:active:translate-y-[0.5px]',
        '[&:not([aria-haspopup])]:active:scale-[0.995]',
      );
    });

    it('draws the input surface, with a resting outline', () => {
      render(<TestCollapsedMenu />);
      expect(screen.getByRole('tab')).toHaveClass(
        'rounded-md',
        'bg-input-background',
        'shadow-xs',
        'outline-solid',
        'outline-1',
        'outline-offset-[-1px]',
        'outline-border',
      );
    });

    it('lights its edge gold on hover, focus, open and press, as an input does', () => {
      render(<TestCollapsedMenu />);
      expect(screen.getByRole('tab')).toHaveClass(
        'control-hover:outline-primary/40',
        'not-aria-invalid:focus-visible:outline-[1.5px]',
        'not-aria-invalid:focus-visible:outline-primary/60',
        'not-aria-invalid:aria-expanded:outline-[1.5px]',
        'not-aria-invalid:aria-expanded:outline-primary/60',
        'not-disabled:not-aria-invalid:active:outline-[1.5px]',
        'not-disabled:not-aria-invalid:active:outline-primary/60',
      );
    });

    it('draws no ring and no 2px outline', () => {
      render(<TestCollapsedMenu />);
      const tokens = screen.getByRole('tab').className.split(' ');
      expect(tokens.some(token => /(^|:)ring/.test(token))).toBe(false);
      expect(tokens.some(token => token.endsWith('outline-2'))).toBe(false);
    });

    it("opens a menu sized to its content with the trigger's width as its minimum", () => {
      render(<TestCollapsedMenu />);
      openMenu();
      expect(screen.getByRole('menu')).toHaveClass(
        'w-max',
        'min-w-(--radix-dropdown-menu-trigger-width)',
      );
    });

    it('stacks its labels tight, ends in a 14px caret and draws 13px icons', () => {
      render(<TestCollapsedMenu activeValue='beta' />);
      expect(screen.getByRole('tab')).toContainHTML('leading-5');
      expect(screen.getByRole('tab')).toContainHTML('size-3.5');
      expect(screen.getByRole('tab').innerHTML).toMatch(IconSizeClass);
    });

    it('left-aligns its label inside the trigger', () => {
      render(<TestCollapsedMenu activeValue='beta' />);
      expect(screen.getByRole('tab')).toHaveClass('justify-start');
      expect(within(screen.getByRole('tab')).getByText('Beta')).toHaveClass('inline-flex');
    });

    it('shows each tab icon beside its label in the trigger', () => {
      render(<TestCollapsedMenu activeValue='beta' />);
      const trigger = within(screen.getByRole('tab'));
      for (const name of ['alpha', 'beta', 'gamma']) {
        expect(trigger.getByTestId(`icon-${name}`)).toBeInTheDocument();
      }
    });

    it('shows the active tab label and hides the menu label from assistive technology', () => {
      render(<TestCollapsedMenu activeValue='beta' />);
      const trigger = within(screen.getByRole('tab'));
      expect(trigger.getByText('Beta')).toHaveAttribute('aria-hidden', 'false');
      expect(trigger.getByText('Menu')).toHaveAttribute('aria-hidden', 'true');
    });

    it('shows the menu label when no tab is active', () => {
      render(<TestCollapsedMenu />);
      expect(within(screen.getByRole('tab')).getByText('Menu')).toHaveAttribute(
        'aria-hidden',
        'false',
      );
    });

    it('keeps every other tab label in the trigger, hidden from assistive technology', () => {
      render(<TestCollapsedMenu activeValue='beta' />);
      const trigger = within(screen.getByRole('tab'));
      expect(trigger.getByText('Alpha')).toHaveAttribute('aria-hidden', 'true');
      expect(trigger.getByText('Gamma')).toHaveAttribute('aria-hidden', 'true');
    });

    it('is a plain button with no tab role in a navigation rail', () => {
      render(<TestCollapsedMenu activeValue='beta' isNavigation />);
      expect(screen.queryByRole('tab')).toBeNull();
      expect(screen.getByRole('button', { name: 'Beta' })).not.toHaveAttribute('aria-selected');
    });
  });

  describe('the menu', () => {
    it('lists every tab once opened, the active one included', () => {
      render(<TestCollapsedMenu activeValue='beta' />);
      openMenu();
      expect(screen.getAllByRole('menuitem').map(item => item.textContent)).toStrictEqual([
        'Alpha',
        'Beta',
        'Gamma',
      ]);
    });

    it('shows each tab icon beside its item', () => {
      render(<TestCollapsedMenu activeValue='beta' />);
      openMenu();
      for (const [name, label] of [
        ['alpha', 'Alpha'],
        ['beta', 'Beta'],
        ['gamma', 'Gamma'],
      ]) {
        const item = screen.getByRole('menuitem', { name: label });
        expect(within(item).getByTestId(`icon-${name}`)).toBeInTheDocument();
      }
    });

    it.each<[string, boolean, readonly string[]]>([
      ['regular', false, ['py-1.5']],
      ['compact', true, ['py-1']],
    ])('gives each item the %s tab height, muted unless active', (_case, isCompact, padding) => {
      render(<TestCollapsedMenu isCompact={isCompact} />);
      openMenu();
      expect(screen.getByRole('menuitem', { name: 'Alpha' })).toHaveClass(
        ...padding,
        'px-4.5',
        'border-transparent',
        'text-muted-foreground',
        'data-[active]:text-foreground',
      );
    });

    it('sets each item label at the tab label size, through the shared label', () => {
      render(<TestCollapsedMenu />);
      openMenu();
      expect(
        within(screen.getByRole('menuitem', { name: 'Alpha' })).getByText(
          (_content, element) => element?.classList.contains('leading-5') === true,
        ),
      ).toHaveClass('text-[13px]', 'font-semibold');
    });

    it('marks the active item, and no other', () => {
      render(<TestCollapsedMenu activeValue='beta' />);
      openMenu();
      const active = screen.getByRole('menuitem', { name: 'Beta' });
      expect(active).toHaveAttribute('data-active');
      expect(active).toHaveAttribute('aria-current', 'true');
      for (const name of ['Alpha', 'Gamma']) {
        const item = screen.getByRole('menuitem', { name });
        expect(item).not.toHaveAttribute('data-active');
        expect(item).not.toHaveAttribute('aria-current');
      }
    });

    it('marks the active item as the current page in a navigation rail', () => {
      render(<TestCollapsedMenu activeValue='gamma' isNavigation />);
      fireEvent.keyDown(screen.getByRole('button', { name: 'Gamma' }), { key: 'Enter' });
      expect(screen.getByRole('menuitem', { name: 'Gamma' })).toHaveAttribute(
        'aria-current',
        'page',
      );
    });

    it('selects the tab a click picks, and runs its own handler', () => {
      render(<TestCollapsedMenu activeValue='alpha' />);
      openMenu();
      fireEvent.click(screen.getByRole('menuitem', { name: 'Beta' }));
      expect(Select).toHaveBeenCalledExactlyOnceWith('beta');
      expect(OnSelectBeta).toHaveBeenCalledTimes(1);
    });

    it('renders a tab with a destination as a link', () => {
      render(<TestCollapsedMenu />);
      openMenu();
      expect(screen.getByRole('menuitem', { name: 'Gamma' })).toHaveAttribute('href', '#gamma');
    });

    it('closes again after a pick', () => {
      render(<TestCollapsedMenu />);
      openMenu();
      fireEvent.click(screen.getByRole('menuitem', { name: 'Alpha' }));
      expect(screen.queryByRole('menu')).toBeNull();
    });
  });
});
