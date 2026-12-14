import type { ComponentProps, FC } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type {
  SidebarItemDefinitions,
  SidebarItemVariant,
  SidebarTooltipSide,
} from '../../../../src/components/navigation/sidebar/types';

import { SidebarArrangement } from '../../../../src/components/navigation/sidebar/context/sidebar';
import { useSidebar } from '../../../../src/components/navigation/sidebar/hooks/use-sidebar';
import { Sidebar } from '../../../../src/components/navigation/sidebar/Sidebar';

const GlyphIcon: FC<ComponentProps<'svg'>> = props => <svg {...props} />;

const TooltipSideReadout: FC = () => {
  const context = useSidebar();
  return (
    <span data-testid='tooltip-side'>
      {context.type === SidebarArrangement.Rail ? context.tooltipSide : null}
    </span>
  );
};

const ItemVariantReadout: FC = () => (
  <span data-testid='item-variant'>{useSidebar().itemVariant}</span>
);

const Items: SidebarItemDefinitions = [
  {
    description: 'Everything you saved',
    href: '#library',
    icon: GlyphIcon,
    label: 'Library',
    value: 'library',
  },
  { href: '#sessions', icon: GlyphIcon, label: 'Sessions', value: 'sessions' },
  { href: '#settings', icon: GlyphIcon, label: 'Settings', value: 'settings' },
];

describe('Sidebar', () => {
  it('renders a nav landmark carrying the aria attributes it is given', () => {
    render(<Sidebar aria-label='Primary' items={Items} width={240} />);
    expect(screen.getByRole('navigation', { name: 'Primary' })).toHaveAttribute(
      'data-slot',
      'sidebar',
    );
  });

  it('renders a plain container when the rail is not navigation', () => {
    render(<Sidebar data-testid='rail' isNavigation={false} items={Items} width={240} />);
    expect(screen.queryByRole('navigation')).toBeNull();
    const rail = screen.getByTestId('rail');
    expect(rail.tagName).toBe('DIV');
    expect(rail).toHaveAttribute('data-slot', 'sidebar');
  });

  it('renders one item per definition, with the first one active', () => {
    render(<Sidebar aria-label='Primary' items={Items} width={240} />);
    expect(screen.getAllByRole('link').map(item => item.dataset.value)).toStrictEqual([
      'library',
      'sessions',
      'settings',
    ]);
    expect(screen.getByRole('link', { name: /Library/ })).toHaveAttribute('data-state', 'active');
  });

  it('honors a default value over the first definition', () => {
    render(<Sidebar aria-label='Primary' defaultValue='sessions' items={Items} width={240} />);
    expect(screen.getByRole('link', { name: 'Sessions' })).toHaveAttribute('data-state', 'active');
  });

  it('activates the clicked item and reports the new value', () => {
    const onValueChange = vi.fn();
    render(
      <Sidebar aria-label='Primary' items={Items} onValueChange={onValueChange} width={240} />,
    );
    fireEvent.click(screen.getByRole('link', { name: 'Sessions' }));
    expect(onValueChange).toHaveBeenCalledWith('sessions');
    expect(screen.getByRole('link', { name: 'Sessions' })).toHaveAttribute('data-state', 'active');
  });

  it("chains a definition's own onSelect ahead of the rail's onValueChange", () => {
    const calls: string[] = [];
    render(
      <Sidebar
        aria-label='Primary'
        items={[
          {
            href: '#library',
            icon: GlyphIcon,
            label: 'Library',
            onSelect: value => calls.push(`item:${value}`),
            value: 'library',
          },
        ]}
        onValueChange={value => calls.push(`rail:${value}`)}
        width={240}
      />,
    );
    fireEvent.click(screen.getByRole('link', { name: 'Library' }));
    expect(calls).toStrictEqual(['item:library', 'rail:library']);
  });

  it('renders composed children instead of items', () => {
    render(
      <Sidebar aria-label='Primary' width={240}>
        <button type='button'>Compose</button>
      </Sidebar>,
    );
    expect(screen.getByRole('button', { name: 'Compose' })).toBeInTheDocument();
  });

  it('follows the controlled value, holding a pick optimistically until it catches up', () => {
    const { rerender } = render(
      <Sidebar aria-label='Primary' items={Items} value='sessions' width={240} />,
    );
    expect(screen.getByRole('link', { name: 'Sessions' })).toHaveAttribute('data-state', 'active');

    fireEvent.click(screen.getByRole('link', { name: 'Settings' }));
    expect(screen.getByRole('link', { name: 'Settings' })).toHaveAttribute('data-state', 'active');

    rerender(<Sidebar aria-label='Primary' items={Items} value='settings' width={240} />);
    expect(screen.getByRole('link', { name: 'Settings' })).toHaveAttribute('data-state', 'active');
    expect(screen.getByRole('link', { name: 'Sessions' })).toHaveAttribute(
      'data-state',
      'inactive',
    );
  });

  it('merges the itemClassName onto every item', () => {
    render(<Sidebar aria-label='Primary' itemClassName='mt-1' items={Items} width={240} />);
    expect(screen.getAllByRole('link').map(item => item.classList.contains('mt-1'))).toStrictEqual([
      true,
      true,
      true,
    ]);
  });

  it('renders items in the expanded form when none is named', () => {
    render(<Sidebar aria-label='Primary' items={Items} width={240} />);
    expect(screen.getByText('Everything you saved')).toBeInTheDocument();
    expect(screen.queryByText('Library', { selector: '.sr-only *' })).toBeNull();
  });

  it('merges the caller class onto the frame, which is what an inset rail renders at', () => {
    render(<Sidebar aria-label='Primary' className='mt-6' items={Items} width={240} />);
    expect(screen.getByRole('navigation')).toHaveClass('flex');
    expect(screen.getByText('Library', { selector: '.mt-6 *' })).toBeInTheDocument();
  });

  it('takes the width it hides below from the caller, which is what owns the viewport', () => {
    expect.assertions(1);
    render(
      <Sidebar
        aria-label='Primary'
        className='hidden min-[860px]:block'
        items={Items}
        width={240}
      />,
    );
    expect(
      screen.getByText('Library', { selector: `.hidden.${CSS.escape('min-[860px]:block')} *` }),
    ).toBeInTheDocument();
  });

  it('wraps the rail in the inset frame by default, which takes the width', () => {
    render(<Sidebar aria-label='Primary' items={Items} width={240} />);
    const rail = screen.getByRole('navigation');
    expect(rail).toHaveClass('raised-surface');
    expect(rail.style.width).toBe('');
    expect(
      screen.getByText('Library', { selector: '.py-2.pl-2[style*="width: 240px"] *' }),
    ).toBeInTheDocument();
  });

  it('applies the width to the rail itself when it is not inset', () => {
    render(
      <Sidebar
        aria-label='Primary'
        isInset={false}
        items={Items}
        style={{ opacity: 0.5 }}
        width='280px'
      />,
    );
    const rail = screen.getByRole('navigation');
    expect(rail).toHaveStyle({ opacity: '0.5', width: '280px' });
    expect(rail).not.toHaveClass('rounded-md');
    expect(screen.queryAllByText(/.*/, { selector: '.py-2.pl-2' })).toHaveLength(0);
  });

  it.each<[string, `${SidebarItemVariant}` | undefined, `${SidebarItemVariant}`]>([
    ['falls back to the navigation variant when the rail names none', undefined, 'navigation'],
    ['carries the navigation variant its rail names', 'navigation', 'navigation'],
    ['carries the menu variant its rail names', 'menu', 'menu'],
  ])('%s through context', (_label, itemVariant, expected) => {
    render(
      <Sidebar itemVariant={itemVariant} width={240}>
        <ItemVariantReadout />
      </Sidebar>,
    );
    expect(screen.getByTestId('item-variant')).toHaveTextContent(expected);
  });

  it.each<[string, SidebarTooltipSide | undefined, SidebarTooltipSide]>([
    ['falls back to the right edge when the rail names none', undefined, 'right'],
    ['carries the bottom edge its rail names', 'bottom', 'bottom'],
    ['carries the left edge its rail names', 'left', 'left'],
    ['carries the top edge its rail names', 'top', 'top'],
  ])('%s to the items through context', (_label, tooltipSide, expected) => {
    render(
      <Sidebar tooltipSide={tooltipSide} width={240}>
        <TooltipSideReadout />
      </Sidebar>,
    );
    expect(screen.getByTestId('tooltip-side')).toHaveTextContent(expected);
  });
});
