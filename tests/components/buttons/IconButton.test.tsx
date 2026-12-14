import type { ComponentProps, FC, ReactElement, ReactNode } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, expectTypeOf, it } from 'vitest';

import type { ControlSize, IconSize } from '../../../src/appearance/enums';
import type { IconButtonProps } from '../../../src/components/buttons/IconButton';

import { IconButton } from '../../../src/components/buttons/IconButton';

const Glyph: FC<ComponentProps<'svg'>> = props => <svg {...props} data-testid='glyph' />;

type SizeRow = [
  Exclude<NonNullable<IconButtonProps['size']>, number>,
  string,
  NonNullable<IconButtonProps['iconSize']>,
];

const SizeRows: SizeRow[] = [
  ['lg', 'h-control-lg', 'md'],
  ['md', 'h-control-md', 'md'],
  ['sm', 'h-control-sm', 'sm'],
  ['xl', 'h-control-xl', 'lg'],
  ['xs', 'h-control-xs', 'sm'],
  ['xs-plus', 'h-control-xs-plus', 'md'],
  ['xxs', 'h-control-xxs', 'xs'],
];

describe('IconButton', () => {
  it('renders a named button at the md size by default', () => {
    render(<IconButton aria-label='Save' icon={Glyph} />);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveAttribute('data-slot', 'icon-button');
    expect(button).toHaveAttribute('data-size', 'md');
    expect(button).toContainElement(screen.getByTestId('glyph'));
  });

  it.each(SizeRows)('is a square of the %s control height', (size, height, iconSize) => {
    render(<IconButton aria-label='Save' icon={Glyph} size={size} />);
    const button = screen.getByRole('button');
    expect(button).toHaveClass(height, 'aspect-square', 'w-auto');
    expect(button).toHaveAttribute('data-size', size);
    expect(screen.getByTestId('glyph')).toHaveClass(`size-icon-${iconSize}`);
  });

  it('takes a passed iconSize over the control icon size', () => {
    render(<IconButton aria-label='Save' icon={Glyph} iconSize='xl' size='sm' />);
    expect(screen.getByTestId('glyph')).toHaveClass('size-icon-xl');
    expect(screen.getByTestId('glyph')).not.toHaveClass('size-icon-sm');
  });

  it('sizes a numeric size through the custom property and writes no data-size', () => {
    render(
      <IconButton
        aria-label='Save'
        icon={Glyph}
        iconSize='sm'
        size={26}
        style={{ opacity: 0.5 }}
      />,
    );
    const button = screen.getByRole('button');
    expect(button).toHaveClass('size-(--icon-button-size)', 'aspect-square');
    expect(button).not.toHaveClass('w-auto');
    expect(button.className).not.toMatch(/h-control/);
    expect(button.style.getPropertyValue('--icon-button-size')).toBe('26px');
    expect(button.style.opacity).toBe('0.5');
  });

  it('writes no data-size at a numeric size', () => {
    render(<IconButton aria-label='Save' icon={Glyph} iconSize='sm' size={26} />);
    expect(screen.getByRole('button')).not.toHaveAttribute('data-size');
  });

  it.each([0, -8, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])(
    'falls back to the default step at the unusable pixel size %s',
    size => {
      render(<IconButton aria-label='Save' icon={Glyph} size={size} />);
      const button = screen.getByRole('button');
      expect(button).toHaveClass('h-control-md', 'aspect-square', 'w-auto');
      expect(button).toHaveAttribute('data-size', 'md');
      expect(button.style.getPropertyValue('--icon-button-size')).toBe('');
      expect(screen.getByTestId('glyph')).toHaveClass('size-icon-md');
    },
  );

  it('applies a positive finite pixel size', () => {
    render(<IconButton aria-label='Save' icon={Glyph} size={1} />);
    const button = screen.getByRole('button');
    expect(button.style.getPropertyValue('--icon-button-size')).toBe('1px');
    expect(button).not.toHaveAttribute('data-size');
  });

  it('draws the given iconSize at a numeric size', () => {
    render(<IconButton aria-label='Save' icon={Glyph} iconSize='xl' size={26} />);
    expect(screen.getByTestId('glyph')).toHaveClass('size-icon-xl');
  });

  it.each<[string, number, `${IconSize}`]>([
    ['26px, tied between xxs and xs, as xxs', 26, 'xs'],
    ['31px, tied between xs-plus and sm, as xs-plus', 31, 'md'],
    ['33px, nearest sm, as sm', 33, 'sm'],
    ['48px, past xl, as xl', 48, 'lg'],
  ])('draws the icon of the nearest step at %s', (_label, size, iconSize) => {
    render(<IconButton aria-label='Save' icon={Glyph} size={size} />);
    expect(screen.getByTestId('glyph')).toHaveClass(`size-icon-${iconSize}`);
  });

  it('keeps a numeric size over a caller size class', () => {
    render(
      <IconButton aria-label='Save' className='size-8' icon={Glyph} iconSize='sm' size={26} />,
    );
    const button = screen.getByRole('button');
    expect(button).toHaveClass('size-(--icon-button-size)');
    expect(button).not.toHaveClass('size-8');
  });

  it('sets no custom property at a step size', () => {
    render(<IconButton aria-label='Save' icon={Glyph} size='sm' />);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('h-control-sm', 'aspect-square', 'w-auto');
    expect(button).not.toHaveClass('size-(--icon-button-size)');
    expect(button.style.getPropertyValue('--icon-button-size')).toBe('');
  });

  it('takes a step or pixels as its size and leaves iconSize optional at either', () => {
    expectTypeOf<IconButtonProps['size']>().toEqualTypeOf<`${ControlSize}` | number | undefined>();
    expectTypeOf<IconButtonProps['iconSize']>().toEqualTypeOf<`${IconSize}` | undefined>();
  });

  it('keeps a caller height over the default size height and stays square', () => {
    render(<IconButton aria-label='Save' className='h-12' icon={Glyph} />);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('h-12', 'aspect-square');
    expect(button).not.toHaveClass('h-control-md');
  });

  it('keeps an explicit size height over a caller height', () => {
    render(<IconButton aria-label='Save' className='h-12' icon={Glyph} size='sm' />);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('h-control-sm', 'aspect-square');
    expect(button).not.toHaveClass('h-12');
  });

  it('takes neither the square nor the height in its bare form', () => {
    render(<IconButton aria-label='Save' icon={Glyph} size='sm' variant='bare' />);
    const button = screen.getByRole('button');
    expect(button).not.toHaveClass('aspect-square');
    expect(button).not.toHaveClass('w-auto');
    expect(button.className).not.toMatch(/h-control/);
  });

  it('swaps its icon for a spinner while it is loading', () => {
    render(<IconButton aria-label='Save' icon={Glyph} isLoading />);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(screen.queryByTestId('glyph')).not.toBeInTheDocument();
    expect(button.innerHTML).toContain('animate-spin');
    expect(button).toHaveAttribute('aria-busy', 'true');
  });

  it('places the icon inside a slotted anchor that names itself', () => {
    render(
      <IconButton asChild icon={Glyph}>
        <a aria-label='Back' href='/path' />
      </IconButton>,
    );
    const link = screen.getByRole('link', { name: 'Back' });
    expect(link).toHaveAttribute('data-slot', 'icon-button');
    expect(link).toContainElement(screen.getByTestId('glyph'));
  });

  it('requires an aria-label off asChild and leaves it optional under asChild', () => {
    expectTypeOf<
      Extract<IconButtonProps, { readonly asChild?: false }>['aria-label']
    >().toEqualTypeOf<string>();
    expectTypeOf<
      Extract<IconButtonProps, { readonly asChild: true }>['aria-label']
    >().toEqualTypeOf<string | undefined>();
  });

  it('refuses children off asChild and requires one element under it', () => {
    expectTypeOf<
      Extract<IconButtonProps, { readonly asChild?: false }>['children']
    >().toEqualTypeOf<undefined>();
    expectTypeOf<
      Extract<IconButtonProps, { readonly asChild: true }>['children']
    >().toEqualTypeOf<ReactElement>();
  });

  describe('with a trailing label', () => {
    it('drops the square for a minimum width and a start padding', () => {
      render(<IconButton aria-label='Save' icon={Glyph} trailingLabel={<span>Save it</span>} />);
      const button = screen.getByRole('button');
      expect(button).toHaveClass(
        'min-w-(--icon-button-height)',
        'ps-(--icon-button-inset)',
        'h-control-md',
      );
      expect(button).not.toHaveClass('aspect-square');
      expect(button).toContainElement(screen.getByText('Save it'));
    });

    it('sets its height and inset properties from the step and the icon size', () => {
      render(
        <IconButton
          aria-label='Save'
          icon={Glyph}
          iconSize='lg'
          size='sm'
          trailingLabel={<span>Save it</span>}
        />,
      );
      const button = screen.getByRole('button');
      expect(button.style.getPropertyValue('--icon-button-height')).toBe(
        'var(--spacing-control-sm)',
      );
      expect(button.style.getPropertyValue('--icon-button-inset')).toBe(
        'calc((var(--icon-button-height) - var(--spacing-icon-lg)) / 2)',
      );
    });

    it('sets its height property to the pixels of a numeric size and sizes only its height', () => {
      render(
        <IconButton
          aria-label='Save'
          icon={Glyph}
          size={36}
          trailingLabel={<span>Save it</span>}
        />,
      );
      const button = screen.getByRole('button');
      expect(button.style.getPropertyValue('--icon-button-height')).toBe('36px');
      expect(button.style.getPropertyValue('--icon-button-size')).toBe('36px');
      expect(button).toHaveClass('h-(--icon-button-size)');
      expect(button).not.toHaveClass('size-(--icon-button-size)');
      expect(button).not.toHaveClass('aspect-square');
    });

    it('keeps a caller style beside the label properties', () => {
      render(
        <IconButton
          aria-label='Save'
          icon={Glyph}
          style={{ opacity: 0.5 }}
          trailingLabel={<span>Save it</span>}
        />,
      );
      expect(screen.getByRole('button').style.opacity).toBe('0.5');
    });

    it.each<[string, ReactNode]>([
      ['absent', undefined],
      ['null', null],
      ['false', false],
      ['an empty string', ''],
    ])('keeps its square classes and sets no label properties when it is %s', (_label, label) => {
      render(<IconButton aria-label='Save' icon={Glyph} trailingLabel={label} />);
      const button = screen.getByRole('button');
      expect(button).toHaveClass('h-control-md', 'aspect-square', 'w-auto');
      expect(button).not.toHaveClass('min-w-(--icon-button-height)');
      expect(button).not.toHaveClass('ps-(--icon-button-inset)');
      expect(button.style.getPropertyValue('--icon-button-height')).toBe('');
      expect(button.style.getPropertyValue('--icon-button-inset')).toBe('');
    });
  });

  it('offers no inline variant', () => {
    expectTypeOf<Extract<NonNullable<IconButtonProps['variant']>, 'inline'>>().toBeNever();
  });
});
