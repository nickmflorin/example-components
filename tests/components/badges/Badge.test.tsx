import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, expectTypeOf, it, vi } from 'vitest';

import type { BadgeProps } from '../../../src/components/badges';

import { Badge, BadgeEffect } from '../../../src/components/badges';
import { logger } from '../../../src/logger/logger';

const HeightOrPaddingClass = /^(?:h|px)-/u;

const heightAndPaddingClassesOf = (element: HTMLElement): readonly string[] =>
  element.className.split(' ').filter(name => HeightOrPaddingClass.test(name));

describe('Badge', () => {
  beforeEach(() => {
    vi.spyOn(logger, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('root', () => {
    it('renders a div tagged as a badge slot', () => {
      render(<Badge data-testid='badge'>Label</Badge>);
      const badge = screen.getByTestId('badge');
      expect(badge).toBeInstanceOf(HTMLDivElement);
      expect(badge).toHaveAttribute('data-slot', 'badge');
    });

    it('defaults the color and variant attributes to neutral and soft', () => {
      render(<Badge data-testid='badge'>Label</Badge>);
      expect(screen.getByTestId('badge')).toHaveAttribute('data-color', 'neutral');
      expect(screen.getByTestId('badge')).toHaveAttribute('data-variant', 'soft');
    });

    it('reports a passed variant through its data attribute', () => {
      render(
        <Badge data-testid='badge' variant='solid'>
          Label
        </Badge>,
      );
      expect(screen.getByTestId('badge')).toHaveAttribute('data-variant', 'solid');
    });

    it('applies the default shape, weight, size and font classes', () => {
      render(<Badge data-testid='badge'>Label</Badge>);
      expect(screen.getByTestId('badge')).toHaveClass(
        'rounded-full',
        'font-medium',
        'h-5',
        'gap-1',
        'px-2',
        'text-xs',
        'leading-4',
        'font-instrument',
      );
    });

    it('applies a passed shape after the caller className', () => {
      render(
        <Badge className='rounded-sm' data-testid='badge' shape='square'>
          Label
        </Badge>,
      );
      expect(screen.getByTestId('badge')).toHaveClass('rounded-md');
      expect(screen.getByTestId('badge')).not.toHaveClass('rounded-sm', 'rounded-full');
    });

    it('applies a passed weight after the caller className', () => {
      render(
        <Badge className='font-light' data-testid='badge' fontWeight='bold'>
          Label
        </Badge>,
      );
      expect(screen.getByTestId('badge')).toHaveClass('font-bold');
      expect(screen.getByTestId('badge')).not.toHaveClass('font-light', 'font-medium');
    });

    it('applies a passed font family in place of the default', () => {
      render(
        <Badge data-testid='badge' font='montserrat'>
          Label
        </Badge>,
      );
      expect(screen.getByTestId('badge')).toHaveClass('font-sans');
      expect(screen.getByTestId('badge')).not.toHaveClass('font-instrument');
    });

    it('applies a passed font family after the caller className', () => {
      render(
        <Badge className='font-instrument' data-testid='badge' font='montserrat'>
          Label
        </Badge>,
      );
      expect(screen.getByTestId('badge')).toHaveClass('font-sans');
      expect(screen.getByTestId('badge')).not.toHaveClass('font-instrument');
    });

    it('applies a passed size after the caller className', () => {
      render(
        <Badge className='px-4' data-testid='badge' size='lg'>
          Label
        </Badge>,
      );
      expect(screen.getByTestId('badge')).toHaveClass('h-7', 'px-3');
      expect(screen.getByTestId('badge')).not.toHaveClass('px-4', 'h-5');
    });

    it('sizes the lg-plus badge at 30px with the large text', () => {
      render(
        <Badge data-testid='badge' size='lg-plus'>
          Label
        </Badge>,
      );
      expect(screen.getByTestId('badge')).toHaveClass(
        'h-7.5',
        'gap-1.5',
        'px-3',
        'text-sm',
        'leading-5',
      );
      expect(screen.getByTestId('badge')).not.toHaveClass('h-5', 'text-xs');
    });

    it.each<[string, 'xs' | undefined, string]>([
      ['the default size', undefined, 'text-xs'],
      ['a passed size', 'xs', 'text-xs'],
    ])('lets a caller text class override %s text default', (_label, size, defaultText) => {
      render(
        <Badge className='text-sm' data-testid='badge' size={size}>
          Label
        </Badge>,
      );
      expect(screen.getByTestId('badge')).toHaveClass('text-sm');
      expect(screen.getByTestId('badge')).not.toHaveClass(defaultText);
    });

    it.each<[string, 'xs' | undefined, string]>([
      ['the default size', undefined, 'h-5'],
      ['a passed size', 'xs', 'h-4'],
    ])('drops a caller height in favor of %s height', (_label, size, sizeHeight) => {
      render(
        <Badge className='h-8' data-testid='badge' size={size}>
          Label
        </Badge>,
      );
      expect(screen.getByTestId('badge')).toHaveClass(sizeHeight);
      expect(screen.getByTestId('badge')).not.toHaveClass('h-8');
    });

    it.each<[string, BadgeEffect, string]>([
      ['halo', BadgeEffect.Halo, 'badge-halo'],
      ['shimmer', BadgeEffect.Shimmer, 'badge-shimmer'],
    ])('adds the %s effect class', (_label, effect, effectClass) => {
      render(
        <Badge data-testid='badge' effect={effect}>
          Label
        </Badge>,
      );
      expect(screen.getByTestId('badge')).toHaveClass(effectClass);
    });
  });

  describe('compact variant', () => {
    it('reports the compact variant and the color through data attributes', () => {
      render(
        <Badge color='success' data-testid='badge' variant='compact'>
          Label
        </Badge>,
      );
      expect(screen.getByTestId('badge')).toHaveAttribute('data-variant', 'compact');
      expect(screen.getByTestId('badge')).toHaveAttribute('data-color', 'success');
    });

    it('sets no height or padding class but keeps the default gap and text classes', () => {
      render(
        <Badge data-testid='badge' variant='compact'>
          Label
        </Badge>,
      );
      expect(screen.getByTestId('badge')).toHaveClass('gap-1', 'text-xs', 'leading-4');
      expect(heightAndPaddingClassesOf(screen.getByTestId('badge'))).toStrictEqual([]);
    });

    it('applies a passed size to the gap and text alone', () => {
      render(
        <Badge data-testid='badge' size='lg-plus' variant='compact'>
          Label
        </Badge>,
      );
      expect(screen.getByTestId('badge')).toHaveClass('gap-1.5', 'text-sm', 'leading-5');
      expect(heightAndPaddingClassesOf(screen.getByTestId('badge'))).toStrictEqual([]);
    });
  });

  describe('surface variants', () => {
    it.each<[string, 'ghost' | 'outlined' | 'soft' | 'solid']>([
      ['solid', 'solid'],
      ['soft', 'soft'],
      ['outlined', 'outlined'],
      ['ghost', 'ghost'],
    ])('keeps the dimension and gap classes for the %s variant', (_label, variant) => {
      render(
        <Badge data-testid='badge' variant={variant}>
          Label
        </Badge>,
      );
      expect(screen.getByTestId('badge')).toHaveClass('h-5', 'px-2', 'gap-1');
      expect(screen.getByTestId('badge')).toHaveAttribute('data-variant', variant);
    });
  });

  describe('icon sizing', () => {
    it.each<[string, 'lg' | 'lg-plus' | 'md' | 'sm' | 'xl' | 'xs' | undefined, string]>([
      ['the default size', undefined, 'size-icon-xs'],
      ['xs', 'xs', 'size-icon-xs'],
      ['sm', 'sm', 'size-icon-xs'],
      ['md', 'md', 'size-icon-sm'],
      ['lg', 'lg', 'size-icon-sm'],
      ['lg-plus', 'lg-plus', 'size-icon-sm'],
      ['xl', 'xl', 'size-icon-sm'],
    ])('sizes the icon of the %s badge from its size', (_label, size, iconClass) => {
      render(
        <Badge icon={<svg />} size={size}>
          Label
        </Badge>,
      );
      expect(screen.getByTestId('badge-icon')).toHaveClass(iconClass);
    });

    it('sizes the icon with iconSize in place of the size default', () => {
      render(
        <Badge icon={<svg />} iconSize='lg' size='sm'>
          Label
        </Badge>,
      );
      expect(screen.getByTestId('badge-icon')).toHaveClass('size-icon-lg');
      expect(screen.getByTestId('badge-icon')).not.toHaveClass('size-icon-xs');
    });
  });

  describe('icon with label', () => {
    it('keeps the label visible beside the icon', () => {
      render(<Badge icon={<svg />}>Label</Badge>);
      expect(screen.getByText('Label')).not.toHaveClass('sr-only');
      expect(screen.getByTestId('badge-icon')).toBeInTheDocument();
    });
  });

  describe('label', () => {
    it('renders the children in a truncating label span', () => {
      render(<Badge>Label</Badge>);
      const label = screen.getByText('Label');
      expect(label).toBeInstanceOf(HTMLSpanElement);
      expect(label).toHaveAttribute('data-slot', 'badge-label');
      expect(label).toHaveClass('truncate');
    });

    it("uses the caller's element as the label when hasLabelSlot is set", () => {
      render(
        <Badge hasLabelSlot>
          <strong>Label</strong>
        </Badge>,
      );
      const label = screen.getByText('Label');
      expect(label.tagName).toBe('STRONG');
      expect(label).toHaveAttribute('data-slot', 'badge-label');
      expect(label).toHaveClass('truncate');
    });
  });

  describe('icon', () => {
    it('renders the icon before the label by default', () => {
      render(
        <Badge hasLabelSlot icon={<svg data-testid='icon' />}>
          <span data-testid='label'>Label</span>
        </Badge>,
      );
      expect(
        screen.getAllByTestId(/^(icon|label)$/).map(element => element.dataset.testid),
      ).toStrictEqual(['icon', 'label']);
    });

    it('renders the icon after the label with iconPosition right', () => {
      render(
        <Badge hasLabelSlot icon={<svg data-testid='icon' />} iconPosition='right'>
          <span data-testid='label'>Label</span>
        </Badge>,
      );
      expect(
        screen.getAllByTestId(/^(icon|label)$/).map(element => element.dataset.testid),
      ).toStrictEqual(['label', 'icon']);
    });

    it.each<[string, boolean | null]>([
      ['null', null],
      ['false', false],
    ])('renders no icon slot for a %s icon', (_label, icon) => {
      render(
        <Badge data-testid='badge' icon={icon}>
          Label
        </Badge>,
      );
      expect(screen.queryByTestId('badge-icon')).not.toBeInTheDocument();
    });

    it('tags the rendered icon as the badge icon slot', () => {
      render(<Badge icon={<svg />}>Label</Badge>);
      const icon = screen.getByTestId('badge-icon');
      expect(icon).toBeInstanceOf(SVGSVGElement);
      expect(icon).toHaveAttribute('data-slot', 'badge-icon');
    });
  });

  describe('loading', () => {
    it('marks the root busy and loading', () => {
      render(
        <Badge data-testid='badge' isLoading>
          Label
        </Badge>,
      );
      expect(screen.getByTestId('badge')).toHaveAttribute('aria-busy', 'true');
      expect(screen.getByTestId('badge')).toHaveAttribute('data-loading', 'true');
    });

    it('leaves the root idle when not loading', () => {
      render(<Badge data-testid='badge'>Label</Badge>);
      expect(screen.getByTestId('badge')).not.toHaveAttribute('aria-busy');
      expect(screen.getByTestId('badge')).not.toHaveAttribute('data-loading');
    });

    it('replaces the icon with the icon spinner and renders no fallback spinner', () => {
      render(
        <Badge data-testid='badge' icon={<svg data-testid='icon' />} isLoading>
          Label
        </Badge>,
      );
      expect(screen.queryByTestId('icon')).not.toBeInTheDocument();
      expect(screen.getByTestId('badge-icon')).toHaveClass('animate-spin');
      expect(screen.getByTestId('badge-icon')).toHaveAttribute('data-loading', '');
      expect(document.body).not.toContainHTML('data-slot="fallback-spinner"');
    });

    it('renders the fallback spinner when there is no icon', () => {
      render(
        <Badge data-testid='badge' isLoading>
          Label
        </Badge>,
      );
      expect(screen.queryByTestId('badge-icon')).not.toBeInTheDocument();
      expect(document.body).toContainHTML('data-slot="fallback-spinner"');
    });

    it('renders the fallback spinner for an icon that renders nothing', () => {
      render(
        <Badge icon={null} isLoading>
          Label
        </Badge>,
      );
      expect(document.body).toContainHTML('data-slot="fallback-spinner"');
    });

    it('keeps the label visible while loading', () => {
      render(<Badge isLoading>Label</Badge>);
      expect(screen.getByText('Label')).not.toHaveClass('invisible');
    });

    it('renders no spinner when not loading', () => {
      render(<Badge icon={<svg />}>Label</Badge>);
      expect(screen.getByTestId('badge-icon')).not.toHaveClass('animate-spin');
      expect(document.body).not.toContainHTML('data-slot="fallback-spinner"');
    });

    it('marks a loading button root busy and aria-disabled, with no disabled attribute', () => {
      render(
        <Badge isLoading onClick={vi.fn()}>
          Label
        </Badge>,
      );
      expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true');
      expect(screen.getByRole('button')).toHaveAttribute('aria-disabled', 'true');
      expect(screen.getByRole('button')).not.toHaveAttribute('disabled');
    });

    it('keeps a loading button root focusable', async () => {
      expect.hasAssertions();
      const user = userEvent.setup();
      render(
        <Badge isLoading onClick={vi.fn()}>
          Label
        </Badge>,
      );
      await user.tab();
      expect(screen.getByRole('button')).toHaveFocus();
    });

    it('does not call onClick on a click while loading', async () => {
      expect.hasAssertions();
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(
        <Badge isLoading onClick={onClick}>
          Label
        </Badge>,
      );
      await user.click(screen.getByRole('button'));
      expect(onClick).not.toHaveBeenCalled();
    });

    it.each<[string, string]>([
      ['Enter', '{Enter}'],
      ['Space', ' '],
    ])('does not call onClick on %s while loading', async (_label, key) => {
      expect.hasAssertions();
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(
        <Badge isLoading onClick={onClick}>
          Label
        </Badge>,
      );
      await user.tab();
      await user.keyboard(key);
      expect(onClick).not.toHaveBeenCalled();
    });

    it('marks a loading link root busy and aria-disabled, out of the tab order', () => {
      render(
        <Badge href='/somewhere' isLoading>
          Label
        </Badge>,
      );
      expect(screen.getByRole('link')).toHaveAttribute('aria-busy', 'true');
      expect(screen.getByRole('link')).toHaveAttribute('aria-disabled', 'true');
      expect(screen.getByRole('link')).toHaveAttribute('tabindex', '-1');
    });

    it('cancels the click on a loading link root so it does not navigate', () => {
      render(
        <Badge href='/somewhere' isLoading>
          Label
        </Badge>,
      );
      expect(fireEvent.click(screen.getByRole('link'))).toBe(false);
    });

    it('leaves an idle link root in the tab order, unmarked and navigable', () => {
      render(<Badge href='/somewhere'>Label</Badge>);
      expect(screen.getByRole('link')).not.toHaveAttribute('tabindex');
      expect(screen.getByRole('link')).not.toHaveAttribute('aria-disabled');
      expect(fireEvent.click(screen.getByRole('link'))).toBe(true);
    });
  });

  describe('press', () => {
    it('renders onClick as a button root named by its label', () => {
      render(<Badge onClick={vi.fn()}>Label</Badge>);
      expect(screen.getByRole('button', { name: 'Label' })).toHaveAttribute('data-slot', 'badge');
      expect(screen.getByRole('button', { name: 'Label' })).toHaveAttribute('type', 'button');
    });

    it('calls onClick when the button root is pressed', async () => {
      expect.hasAssertions();
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(<Badge onClick={onClick}>Label</Badge>);
      await user.click(screen.getByRole('button', { name: 'Label' }));
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('renders href as an anchor root pointing at the destination', () => {
      render(<Badge href='/somewhere'>Label</Badge>);
      const link = screen.getByRole('link', { name: 'Label' });
      expect(link).toBeInstanceOf(HTMLAnchorElement);
      expect(link).toHaveAttribute('href', '/somewhere');
      expect(link).toHaveAttribute('data-slot', 'badge');
    });

    it('calls the caller onClick on a link root and still lets it navigate', () => {
      const onClick = vi.fn();
      render(
        <Badge href='/somewhere' onClick={onClick}>
          Label
        </Badge>,
      );
      expect(fireEvent.click(screen.getByRole('link'))).toBe(true);
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('cancels navigation on a loading link root without calling the caller onClick', () => {
      const onClick = vi.fn();
      render(
        <Badge href='/somewhere' isLoading onClick={onClick}>
          Label
        </Badge>,
      );
      expect(fireEvent.click(screen.getByRole('link'))).toBe(false);
      expect(onClick).not.toHaveBeenCalled();
    });

    it.each([
      [
        'a button',
        'button',
        <Badge color='success' isLoading key='button' onClick={vi.fn()} variant='solid'>
          Label
        </Badge>,
      ],
      [
        'a link',
        'link',
        <Badge color='success' href='/somewhere' isLoading key='link' variant='solid'>
          Label
        </Badge>,
      ],
    ])(
      'carries the slot, color, variant and loading attributes on %s root',
      (_label, role, badge) => {
        render(badge);
        expect(screen.getByRole(role)).toHaveAttribute('data-slot', 'badge');
        expect(screen.getByRole(role)).toHaveAttribute('data-color', 'success');
        expect(screen.getByRole(role)).toHaveAttribute('data-variant', 'solid');
        expect(screen.getByRole(role)).toHaveAttribute('data-loading', 'true');
      },
    );

    it.each([
      [
        'a button',
        <Badge key='button' onClick={vi.fn()}>
          Label
        </Badge>,
      ],
      [
        'a link',
        <Badge href='/somewhere' key='link'>
          Label
        </Badge>,
      ],
    ])('renders no badge action overlay for %s', (_label, badge) => {
      render(badge);
      expect(document.body).not.toContainHTML('data-slot="badge-action"');
    });

    it.each([
      [
        'a button',
        'button',
        <Badge aria-label='Custom name' key='button' onClick={vi.fn()}>
          Label
        </Badge>,
      ],
      [
        'a link',
        'link',
        <Badge aria-label='Custom name' href='/somewhere' key='link'>
          Label
        </Badge>,
      ],
    ])('puts a caller aria-label on %s root', (_label, role, badge) => {
      render(badge);
      expect(screen.getByRole(role, { name: 'Custom name' })).toHaveAttribute('data-slot', 'badge');
    });

    it('renders no screen-reader-only span on a link root', () => {
      render(
        <Badge aria-label='Custom name' href='/somewhere'>
          Label
        </Badge>,
      );
      expect(screen.queryByText('Custom name')).not.toBeInTheDocument();
    });

    it('sets no aria-label on the root of a non-pressable badge', () => {
      render(
        <Badge aria-label='Custom name' data-testid='badge'>
          Label
        </Badge>,
      );
      expect(screen.getByTestId('badge')).not.toHaveAttribute('aria-label');
    });

    it('names a non-pressable badge with a screen-reader-only span', () => {
      render(
        <Badge aria-label='Custom name' data-testid='badge'>
          Label
        </Badge>,
      );
      const name = within(screen.getByTestId('badge')).getByText('Custom name');
      expect(name.tagName).toBe('SPAN');
      expect(name).toHaveAttribute('data-slot', 'badge-sr-label');
      expect(name).toHaveClass('sr-only');
    });

    it('renders no screen-reader-only span on a pressable badge', () => {
      render(
        <Badge aria-label='Custom name' onClick={vi.fn()}>
          Label
        </Badge>,
      );
      expect(screen.queryByText('Custom name')).not.toBeInTheDocument();
    });

    it('renders no action for a badge that is not pressable', () => {
      render(<Badge>Label</Badge>);
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
      expect(screen.queryByRole('link')).not.toBeInTheDocument();
    });
  });

  describe('affix and close', () => {
    it('renders the affix after the label', () => {
      render(
        <Badge affix={<span data-testid='affix' />} hasLabelSlot>
          <span data-testid='label'>Label</span>
        </Badge>,
      );
      expect(
        screen.getAllByTestId(/^(label|affix)$/).map(element => element.dataset.testid),
      ).toStrictEqual(['label', 'affix']);
    });

    it.each<[string, boolean | null | string | undefined]>([
      ['null', null],
      ['false', false],
      ['undefined', undefined],
      ['an empty string', ''],
    ])('renders no affix slot for %s', (_label, affix) => {
      render(<Badge affix={affix}>Label</Badge>);
      expect(screen.queryByTestId('badge-affix')).not.toBeInTheDocument();
    });

    it('wraps a renderable affix in the affix slot', () => {
      render(<Badge affix={<span data-testid='affix' />}>Label</Badge>);
      expect(within(screen.getByTestId('badge-affix')).getByTestId('affix')).toBeInTheDocument();
    });

    it('renders the close button after the affix, labelled Remove by default', () => {
      render(
        <Badge affix={<button data-testid='affix' type='button' />} onClose={vi.fn()}>
          Label
        </Badge>,
      );
      expect(screen.getByRole('button', { name: 'Remove' })).toHaveAttribute(
        'data-slot',
        'badge-close',
      );
      expect(
        screen.getAllByRole('button').map(element => element.dataset.testid ?? 'close'),
      ).toStrictEqual(['affix', 'close']);
    });

    it('labels the close button with closeLabel', () => {
      render(
        <Badge closeLabel='Dismiss' onClose={vi.fn()}>
          Label
        </Badge>,
      );
      expect(screen.getByRole('button', { name: 'Dismiss' })).toBeInTheDocument();
    });

    it('calls onClose when the close button is pressed', async () => {
      expect.hasAssertions();
      const user = userEvent.setup();
      const onClose = vi.fn();
      render(<Badge onClose={onClose}>Label</Badge>);
      await user.click(screen.getByRole('button', { name: 'Remove' }));
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('renders the close button only on the static form', () => {
      render(
        <>
          <Badge onClose={vi.fn()}>Static</Badge>
          <Badge onClick={vi.fn()}>Pressable</Badge>
          <Badge href='/somewhere'>Linked</Badge>
        </>,
      );
      expect(screen.getAllByRole('button', { name: 'Remove' })).toHaveLength(1);
      expect(screen.getByRole('button', { name: 'Pressable' })).toBeInTheDocument();
    });
  });

  describe('selection', () => {
    it.each([
      [
        'a static',
        <Badge data-testid='root' isSelected key='static'>
          Label
        </Badge>,
      ],
      [
        'a pressable',
        <Badge data-testid='root' isSelected key='pressable' onClick={vi.fn()}>
          Label
        </Badge>,
      ],
      [
        'a linked',
        <Badge data-testid='root' href='/somewhere' isSelected key='link'>
          Label
        </Badge>,
      ],
    ])('marks %s badge selected with isSelected', (_label, badge) => {
      render(badge);
      expect(screen.getByTestId('root')).toHaveAttribute('data-selected', '');
    });

    it('leaves an unselected badge unmarked', () => {
      render(<Badge data-testid='badge'>Label</Badge>);
      expect(screen.getByTestId('badge')).not.toHaveAttribute('data-selected');
    });

    it.each([
      [
        'aria-pressed',
        <Badge aria-pressed data-testid='root' key='pressed' onClick={vi.fn()}>
          Label
        </Badge>,
      ],
      [
        'aria-selected',
        <Badge aria-selected data-testid='root' key='selected' onClick={vi.fn()}>
          Label
        </Badge>,
      ],
      [
        'aria-expanded',
        <Badge aria-expanded data-testid='root' key='expanded' onClick={vi.fn()}>
          Label
        </Badge>,
      ],
    ])('derives the selection from a true %s on a pressable badge', (_label, badge) => {
      render(badge);
      expect(screen.getByTestId('root')).toHaveAttribute('data-selected', '');
    });

    it('does not mark a pressable badge whose aria-pressed is false', () => {
      render(
        <Badge aria-pressed={false} data-testid='badge' onClick={vi.fn()}>
          Label
        </Badge>,
      );
      expect(screen.getByTestId('badge')).not.toHaveAttribute('data-selected');
    });

    it.each([
      [
        'a static',
        <Badge data-testid='root' key='static' selectedColor='success' selectedVariant='solid'>
          Label
        </Badge>,
      ],
      [
        'a pressable',
        <Badge
          data-testid='root'
          key='pressable'
          onClick={vi.fn()}
          selectedColor='success'
          selectedVariant='solid'
        >
          Label
        </Badge>,
      ],
      [
        'a linked',
        <Badge
          data-testid='root'
          href='/somewhere'
          key='link'
          selectedColor='success'
          selectedVariant='solid'
        >
          Label
        </Badge>,
      ],
    ])('reports the selected swap on %s badge', (_label, badge) => {
      render(badge);
      expect(screen.getByTestId('root')).toHaveAttribute('data-selected-color', 'success');
      expect(screen.getByTestId('root')).toHaveAttribute('data-selected-variant', 'solid');
    });

    it.each([
      [
        'a pressable',
        <Badge
          data-testid='root'
          hoverColor='error'
          hoverVariant='solid'
          key='pressable'
          onClick={vi.fn()}
        >
          Label
        </Badge>,
      ],
      [
        'a linked',
        <Badge
          data-testid='root'
          hoverColor='error'
          hoverVariant='solid'
          href='/somewhere'
          key='link'
        >
          Label
        </Badge>,
      ],
    ])('reports the hover swap on %s badge', (_label, badge) => {
      render(badge);
      expect(screen.getByTestId('root')).toHaveAttribute('data-hover-color', 'error');
      expect(screen.getByTestId('root')).toHaveAttribute('data-hover-variant', 'solid');
    });

    it('reports no swap attributes where none is passed', () => {
      render(
        <Badge data-testid='badge' onClick={vi.fn()}>
          Label
        </Badge>,
      );
      expect(screen.getByTestId('badge')).not.toHaveAttribute('data-hover-color');
      expect(screen.getByTestId('badge')).not.toHaveAttribute('data-hover-variant');
      expect(screen.getByTestId('badge')).not.toHaveAttribute('data-selected-color');
      expect(screen.getByTestId('badge')).not.toHaveAttribute('data-selected-variant');
    });

    it.each([
      [
        'a pressable',
        <Badge data-testid='root' key='pressable' onClick={vi.fn()}>
          Label
        </Badge>,
      ],
      [
        'a linked',
        <Badge data-testid='root' href='/somewhere' key='link'>
          Label
        </Badge>,
      ],
    ])('draws no interim outline-solid class on %s badge', (_label, badge) => {
      render(badge);
      expect(screen.getByTestId('root')).not.toHaveClass('outline-solid');
    });
  });

  describe('props', () => {
    it('refuses the hover swaps on a static badge', () => {
      expectTypeOf<{
        readonly children: string;
        readonly hoverColor: 'error';
      }>().not.toExtend<BadgeProps>();
      expectTypeOf<{
        readonly children: string;
        readonly hoverVariant: 'solid';
      }>().not.toExtend<BadgeProps>();
    });

    it('accepts the hover swaps on a pressable and a linked badge', () => {
      expectTypeOf<{
        readonly children: string;
        readonly hoverColor: 'error';
        readonly hoverVariant: 'solid';
        readonly onClick: () => void;
      }>().toExtend<BadgeProps>();
      expectTypeOf<{
        readonly children: string;
        readonly hoverColor: 'error';
        readonly hoverVariant: 'solid';
        readonly href: string;
      }>().toExtend<BadgeProps>();
    });

    it('accepts the selection props on every form', () => {
      expectTypeOf<{
        readonly children: string;
        readonly isSelected: boolean;
        readonly selectedColor: 'success';
        readonly selectedVariant: 'solid';
      }>().toExtend<BadgeProps>();
    });

    it('refuses the variant swaps on a compact badge', () => {
      expectTypeOf<{
        readonly children: string;
        readonly hoverVariant: 'solid';
        readonly onClick: () => void;
        readonly variant: 'compact';
      }>().not.toExtend<BadgeProps>();
      expectTypeOf<{
        readonly children: string;
        readonly selectedVariant: 'solid';
        readonly variant: 'compact';
      }>().not.toExtend<BadgeProps>();
    });

    it('accepts onClick with href, and rejects onClose with either', () => {
      expectTypeOf<{
        readonly children: string;
        readonly href: string;
        readonly onClick: () => void;
      }>().toExtend<BadgeProps>();
      expectTypeOf<{
        readonly children: string;
        readonly onClick: () => void;
        readonly onClose: () => void;
      }>().not.toExtend<BadgeProps>();
      expectTypeOf<{
        readonly children: string;
        readonly href: string;
        readonly onClose: () => void;
      }>().not.toExtend<BadgeProps>();
    });
  });
});
