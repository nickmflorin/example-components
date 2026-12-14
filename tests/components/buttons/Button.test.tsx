import type { ComponentProps, FC } from 'react';

import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, expectTypeOf, it, vi } from 'vitest';

import type { ButtonFontSize, ButtonProps } from '../../../src/components/buttons/Button';

import { Button } from '../../../src/components/buttons/Button';
import { logger } from '../../../src/logger/logger';

const Glyph: FC<ComponentProps<'svg'>> = props => <svg {...props} data-testid='glyph' />;

const BoxedClassPattern = /(?:^|\s)(?:has-|h-control|py-control|px-)/;

type SizeRow = [
  NonNullable<ButtonProps['size']>,
  string,
  string,
  string,
  string,
  string,
  NonNullable<ButtonProps['iconSize']>,
];

const SizeRows: SizeRow[] = [
  ['lg', 'h-control-lg', 'py-control-inset-lg', 'text-base', 'gap-2', '*6', 'md'],
  ['md', 'h-control-md', 'py-control-inset-md', 'text-sm', 'gap-2', '*4', 'md'],
  ['sm', 'h-control-sm', 'py-control-inset-sm', 'text-sm', 'gap-1.5', '*3', 'sm'],
  ['xl', 'h-control-xl', 'py-control-inset-xl', 'text-base', 'gap-2.5', '*6', 'lg'],
  ['xs', 'h-control-xs', 'py-control-inset-xs', 'text-xs', 'gap-1', '*2.5', 'sm'],
  ['xs-plus', 'h-control-xs-plus', 'py-control-inset-xs-plus', 'text-sm', 'gap-1.5', '*3', 'md'],
  ['xxs', 'h-control-xxs', 'py-control-inset-xxs', 'text-xs', 'gap-1', '*2', 'xs'],
];

describe('Button', () => {
  beforeEach(() => {
    vi.spyOn(logger, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders a button named data-slot button at the md size by default', () => {
    render(<Button>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveAttribute('data-slot', 'button');
    expect(button).toHaveAttribute('data-size', 'md');
  });

  it.each(SizeRows)(
    'sets the %s size from the height, inset, text, gap, padding and line height',
    (size, height, inset, text, gap, padding) => {
      render(<Button size={size}>Save</Button>);
      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('data-size', size);
      expect(button).toHaveClass(
        height,
        inset,
        text,
        gap,
        `leading-control-${size}`,
        'px-(--button-padding-x)',
        `[--button-padding-x:calc(var(--spacing)${padding})]`,
      );
    },
  );

  it('keeps the size line height over a caller text size in className', () => {
    render(<Button className='text-lg'>Save</Button>);
    expect(screen.getByRole('button')).toHaveClass('text-lg', 'leading-control-md');
  });

  it('keeps the size line height over a fontSize and drops the size text class', () => {
    render(
      <Button fontSize='xs' size='sm'>
        Save
      </Button>,
    );
    const button = screen.getByRole('button');
    expect(button).toHaveClass('text-xs', 'leading-control-sm', 'h-control-sm');
    expect(button).not.toHaveClass('text-sm');
  });

  it('sets an xs-plus fontSize in the 13px theme size over a large size', () => {
    render(
      <Button fontSize='xs-plus' size='lg'>
        Save
      </Button>,
    );
    const button = screen.getByRole('button');
    expect(button).toHaveClass('text-xs-plus', 'leading-control-lg', 'h-control-lg');
    expect(button).not.toHaveClass('text-base');
  });

  it('applies a fontSize over a conflicting className and keeps the line height', () => {
    render(
      <Button className='text-lg' fontSize='sm' size='xs'>
        Save
      </Button>,
    );
    const button = screen.getByRole('button');
    expect(button).toHaveClass('text-sm', 'leading-control-xs');
    expect(button).not.toHaveClass('text-lg');
  });

  it('keeps the size line height over a caller line height class', () => {
    render(<Button className='leading-none'>Save</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('leading-control-md');
    expect(button).not.toHaveClass('leading-none');
  });

  it('takes the medium weight by default and a passed weight in its place', () => {
    const { rerender } = render(<Button>Save</Button>);
    expect(screen.getByRole('button')).toHaveClass('font-medium');
    rerender(<Button fontWeight='semibold'>Save</Button>);
    expect(screen.getByRole('button')).toHaveClass('font-semibold');
    expect(screen.getByRole('button')).not.toHaveClass('font-medium');
  });

  it.each(SizeRows)(
    'drops the height, inset and padding of a bare button at the %s size',
    (size, _height, _inset, text, gap) => {
      render(
        <Button size={size} variant='bare'>
          Save
        </Button>,
      );
      const button = screen.getByRole('button');
      expect(button).toHaveClass(text, gap, `leading-control-${size}`);
      expect(button.className).not.toMatch(BoxedClassPattern);
      expect(button).toHaveAttribute('data-size', size);
    },
  );

  it('drops every size class from an inline button and writes no data-size', () => {
    render(<Button variant='inline'>Save</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('align-baseline', 'text-[length:inherit]', 'leading-[inherit]');
    expect(button.className).not.toMatch(BoxedClassPattern);
    expect(button.className).not.toMatch(/gap-|leading-control|font-/);
    expect(button).not.toHaveClass('text-sm');
    expect(button).not.toHaveAttribute('data-size');
  });

  describe('icon', () => {
    it.each<[string, NonNullable<ButtonProps['iconPosition']> | undefined, boolean]>([
      ['before the label by default', undefined, true],
      ['before the label on the left', 'left', true],
      ['after the label on the right', 'right', false],
    ])('is placed %s', (_case, iconPosition, isBefore) => {
      render(
        <Button icon={Glyph} iconPosition={iconPosition}>
          Save
        </Button>,
      );
      const button = screen.getByRole('button');
      const markup = button.innerHTML;
      const glyphAt = markup.indexOf('data-testid="glyph"');
      expect(glyphAt).toBeGreaterThanOrEqual(0);
      expect(glyphAt < markup.indexOf('Save')).toBe(isBefore);
    });

    it.each(SizeRows)(
      'takes the control icon size at the %s size',
      (size, _height, _inset, _text, _gap, _padding, iconSize) => {
        render(
          <Button icon={Glyph} size={size}>
            Save
          </Button>,
        );
        expect(screen.getByTestId('glyph')).toHaveClass(`size-icon-${iconSize}`);
      },
    );

    it('takes a passed iconSize over the control icon size', () => {
      render(
        <Button icon={Glyph} iconSize='xl' size='sm'>
          Save
        </Button>,
      );
      const glyph = screen.getByTestId('glyph');
      expect(glyph).toHaveClass('size-icon-xl');
      expect(glyph).not.toHaveClass('size-icon-sm');
    });

    it('sizes the icon of an inline button to the text, unless an iconSize is passed', () => {
      const { rerender } = render(
        <Button icon={Glyph} variant='inline'>
          Save
        </Button>,
      );
      expect(screen.getByTestId('glyph')).toHaveClass('size-[1em]');
      rerender(
        <Button icon={Glyph} iconSize='sm' variant='inline'>
          Save
        </Button>,
      );
      expect(screen.getByTestId('glyph')).toHaveClass('size-icon-sm');
      expect(screen.getByTestId('glyph')).not.toHaveClass('size-[1em]');
    });

    it('is placed inside the anchor under asChild', () => {
      render(
        <Button asChild icon={Glyph}>
          <a href='/path'>Open</a>
        </Button>,
      );
      const link = screen.getByRole('link', { name: 'Open' });
      expect(link).toHaveAttribute('data-slot', 'button');
      expect(link).toContainElement(screen.getByTestId('glyph'));
    });
  });

  describe('while loading', () => {
    it('swaps the icon for a spinner and draws no fallback spinner', () => {
      render(
        <Button icon={Glyph} isLoading>
          Save
        </Button>,
      );
      const button = screen.getByRole('button', { name: 'Save' });
      const markup = button.innerHTML;
      expect(screen.queryByTestId('glyph')).not.toBeInTheDocument();
      expect(markup).toContain('animate-spin');
      expect(markup).not.toContain('data-slot="fallback-spinner"');
    });

    it('draws the fallback spinner when it has no icon', () => {
      render(<Button isLoading>Save</Button>);
      const button = screen.getByRole('button', { name: 'Save' });
      const markup = button.innerHTML;
      expect(markup).toContain('data-slot="fallback-spinner"');
      expect(markup).toContain('animate-spin');
    });

    it('draws the fallback spinner when the icon renders nothing', () => {
      render(
        <Button icon={null} isLoading>
          Save
        </Button>,
      );
      const button = screen.getByRole('button');
      expect(button.innerHTML).toContain('data-slot="fallback-spinner"');
    });

    it('draws a spinner sized to the text for an inline button with no icon', () => {
      render(
        <Button isLoading variant='inline'>
          Save
        </Button>,
      );
      const button = screen.getByRole('button', { name: 'Save' });
      expect(button.innerHTML).toContain('size-[1em]');
    });

    it('draws no spinner while it is idle', () => {
      render(<Button>Save</Button>);
      const button = screen.getByRole('button');
      expect(button.innerHTML).not.toContain('animate-spin');
    });
  });

  it('types its fontSize as the three sizes whose line height gives way to the size', () => {
    expectTypeOf<NonNullable<ButtonProps['fontSize']>>().toEqualTypeOf<ButtonFontSize>();
    expectTypeOf<ButtonFontSize>().toEqualTypeOf<'sm' | 'xs' | 'xs-plus'>();
  });
});
