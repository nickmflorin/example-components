import type { FormEvent } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Bookmark } from 'lucide-react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { ButtonProps } from '../../../../src/components/buttons/legacy/Button';

import { Button } from '../../../../src/components/buttons/legacy/Button';
import { Icon } from '../../../../src/components/icons/Icon';
import { logger } from '../../../../src/logger/logger';

describe('Button', () => {
  it('renders its children as a button', () => {
    render(<Button>Click</Button>);
    expect(screen.getByRole('button', { name: 'Click' })).toBeInTheDocument();
  });

  it('has data-slot="button"', () => {
    render(<Button>x</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('data-slot', 'button');
  });

  it('applies the destructive variant class', () => {
    render(<Button variant='destructive'>Del</Button>);
    const button = screen.getByRole('button', { name: 'Del' });
    expect(button.className).toContain('destructive');
  });

  it('applies the outline variant', () => {
    render(<Button variant='outline'>Outline</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('border-control-border');
  });

  it('applies the secondary variant', () => {
    render(<Button variant='secondary'>Secondary</Button>);
    const button = screen.getByRole('button');
    expect(button.className).toContain('secondary');
  });

  it('applies the ghost variant', () => {
    render(<Button variant='ghost'>Ghost</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('data-variant', 'ghost');
  });

  it('applies the link variant', () => {
    render(<Button variant='link'>Link</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('data-variant', 'link');
    expect(button.className).toContain('underline-offset-4');
  });

  it('takes the press treatment when isPressable is set', () => {
    render(<Button isPressable>Press</Button>);
    const button = screen.getByRole('button');
    expect(button.className).toContain('active:translate-y-[0.5px]');
  });

  it('carries no press treatment by default', () => {
    render(<Button>Press</Button>);
    const button = screen.getByRole('button');
    expect(button.className).not.toContain('active:translate-y-');
  });

  it('applies the xs size', () => {
    render(<Button size='xs'>xs</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('data-size', 'xs');
  });

  it('applies the sm size', () => {
    render(<Button size='sm'>sm</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('data-size', 'sm');
  });

  it('applies the lg size', () => {
    render(<Button size='lg'>lg</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('data-size', 'lg');
  });

  it('pads a size through a variable that its icon rule tightens', () => {
    render(
      <Button>
        <Icon icon={Bookmark} />
        Save
      </Button>,
    );
    expect(screen.getByRole('button')).toHaveClass(
      'px-(--button-padding-x)',
      '[--button-padding-x:calc(var(--spacing)*4)]',
      'has-[>svg]:[--button-padding-x:calc(var(--spacing)*3)]',
    );
  });

  it.each<NonNullable<ButtonProps['size']>>(['default', 'lg', 'sm', 'xs'])(
    "takes a caller's padding over the %s size's, beside an icon as without one",
    size => {
      render(
        <Button className='px-8' size={size}>
          <Icon icon={Bookmark} />
          Save
        </Button>,
      );
      const button = screen.getByRole('button');
      expect(button).toHaveClass('px-8');
      expect(button).not.toHaveClass('px-(--button-padding-x)');
    },
  );

  it.each<[NonNullable<ButtonProps['size']>, string]>([
    ['default', 'gap-2'],
    ['sm', 'gap-1.5'],
    ['xs', 'gap-1'],
  ])("takes a caller's gap between its icon and label over the %s size's", (size, gap) => {
    render(
      <Button className='gap-4' icon={Bookmark} size={size}>
        Save
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveClass('gap-4');
    expect(button).not.toHaveClass(gap);
  });

  it('applies the icon size', () => {
    render(<Button size='icon'>i</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('data-size', 'icon');
  });

  it('applies the icon-sm size', () => {
    render(<Button size='icon-sm'>i</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('data-size', 'icon-sm');
  });

  it('applies the icon-lg size', () => {
    render(<Button size='icon-lg'>i</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('data-size', 'icon-lg');
  });

  it('applies the icon-xs size', () => {
    render(<Button size='icon-xs'>i</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('data-size', 'icon-xs');
  });

  it('applies the icon-xs-plus size at 30px square', () => {
    render(<Button size='icon-xs-plus'>i</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('data-size', 'icon-xs-plus');
    expect(screen.getByRole('button')).toHaveClass('size-7.5');
  });

  describe('fontWeight and fontSize', () => {
    beforeEach(() => {
      vi.spyOn(logger, 'warn').mockImplementation(() => undefined);
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('keeps the medium weight when no weight is passed', () => {
      render(<Button>Save</Button>);
      expect(screen.getByRole('button')).toHaveClass('font-medium');
    });

    it('applies a passed weight in place of the medium default', () => {
      render(<Button fontWeight='semibold'>Save</Button>);
      expect(screen.getByRole('button')).toHaveClass('font-semibold');
      expect(screen.getByRole('button')).not.toHaveClass('font-medium');
    });

    it('applies a passed weight over a conflicting className and reports the drop once', () => {
      const { rerender } = render(
        <Button className='font-thin' fontWeight='semibold'>
          Save
        </Button>,
      );
      rerender(
        <Button className='font-thin' fontWeight='semibold'>
          Save again
        </Button>,
      );
      expect(screen.getByRole('button')).toHaveClass('font-semibold');
      expect(screen.getByRole('button')).not.toHaveClass('font-thin');
      expect(logger.warn).toHaveBeenCalledTimes(1);
    });

    it('sets the text size to xs at the sm size without changing its height', () => {
      render(
        <Button fontSize='xs' size='sm'>
          Save
        </Button>,
      );
      expect(screen.getByRole('button')).toHaveClass('text-xs', 'h-8');
    });

    it("lets a passed sm size override the xs size's text class", () => {
      render(
        <Button fontSize='sm' size='xs'>
          Save
        </Button>,
      );
      expect(screen.getByRole('button')).toHaveClass('text-sm');
      expect(screen.getByRole('button')).not.toHaveClass('text-xs');
    });

    it("leaves the size's own text class when no size is passed", () => {
      render(<Button size='xs'>Save</Button>);
      expect(screen.getByRole('button')).toHaveClass('text-xs');
    });

    it('applies a passed font size over a conflicting className', () => {
      render(
        <Button className='text-lg' fontSize='xs' size='sm'>
          Save
        </Button>,
      );
      expect(screen.getByRole('button')).toHaveClass('text-xs');
      expect(screen.getByRole('button')).not.toHaveClass('text-lg');
    });
  });

  it('renders as the child element when asChild is true', () => {
    render(
      <Button asChild>
        <a href='/path'>Link Button</a>
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'Link Button' });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('data-slot', 'button');
  });

  it('applies additional className', () => {
    render(<Button className='my-class'>styled</Button>);
    expect(screen.getByRole('button')).toHaveClass('my-class');
  });

  it('is disabled when the disabled prop is set', () => {
    render(<Button disabled>Disabled</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('lets a caller rebrand data-slot, which is how the sidebar and combobox name theirs', () => {
    render(<Button data-slot='sidebar-trigger'>Toggle</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('data-slot', 'sidebar-trigger');
  });

  it('swaps a declared icon for the spinner, leaving the label readable', () => {
    render(
      <Button icon={Bookmark} isLoading>
        Save
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Save' });
    const markup = button.innerHTML;
    expect(markup).toContain('animate-spin');
    expect(markup).not.toContain('lucide-bookmark');
  });

  it('carries no fallback spinner when an icon was declared, so the work reports once', () => {
    render(
      <Button icon={Bookmark} isLoading>
        Save
      </Button>,
    );
    const button = screen.getByRole('button');
    expect(button.innerHTML).not.toContain('data-slot="button-spinner"');
  });

  it('renders a declared icon ahead of the label by default', () => {
    render(<Button icon={Bookmark}>Save</Button>);
    const button = screen.getByRole('button');
    const markup = button.innerHTML;
    expect(markup.indexOf('data-slot="button-icon"')).toBeLessThan(markup.indexOf('Save'));
  });

  it('renders a declared icon after the label when the position says so', () => {
    render(
      <Button icon={Bookmark} iconPosition='right'>
        Save
      </Button>,
    );
    const button = screen.getByRole('button');
    const markup = button.innerHTML;
    expect(markup.indexOf('data-slot="button-icon"')).toBeGreaterThan(markup.indexOf('Save'));
  });

  it('falls back to its own spinner when the caller declared no icon at all', () => {
    render(<Button isLoading>Save</Button>);
    const button = screen.getByRole('button');
    const markup = button.innerHTML;
    expect(markup).toContain('data-slot="button-spinner"');
    expect(markup).toContain('animate-spin');
  });

  it('falls back to its own spinner when the declared icon renders nothing', () => {
    render(
      <Button icon={null} isLoading>
        Save
      </Button>,
    );
    const button = screen.getByRole('button');
    expect(button.innerHTML).toContain('data-slot="button-spinner"');
  });

  it('keeps a legacy icon child in the tree and overlays the spinner, holding the width', () => {
    render(
      <Button isLoading>
        <Icon icon={Bookmark} />
        Save
      </Button>,
    );
    const button = screen.getByRole('button');
    expect(button.innerHTML).toContain('lucide-bookmark');
    expect(button.innerHTML).toContain('data-slot="button-spinner"');
  });

  it('wears the treatment that hides a legacy icon child rather than unmounting it', () => {
    render(
      <Button isLoading>
        <Icon icon={Bookmark} />
        Save
      </Button>,
    );
    const button = screen.getByRole('button');
    expect(button.className).toContain('[&:not(:has([data-slot=button-icon]))>svg]:invisible');
  });

  describe('while it reports work', () => {
    it('is marked busy and aria-disabled, and stays natively enabled', () => {
      render(<Button isLoading>Save</Button>);
      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-busy', 'true');
      expect(button).toHaveAttribute('aria-disabled', 'true');
      expect(button).toBeEnabled();
    });

    it('can take focus', () => {
      render(<Button isLoading>Save</Button>);
      const button = screen.getByRole('button');
      button.focus();
      expect(button).toHaveFocus();
    });

    it('keeps the focus it held when the work starts', () => {
      const { rerender } = render(<Button>Save</Button>);
      const button = screen.getByRole('button');
      button.focus();
      rerender(<Button isLoading>Save</Button>);
      expect(button).toHaveFocus();
    });

    it('does not call onClick when activated with the keyboard', async () => {
      expect.hasAssertions();
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(
        <Button isLoading onClick={onClick}>
          Save
        </Button>,
      );
      screen.getByRole('button').focus();
      await user.keyboard('{Enter}');
      await user.keyboard(' ');
      expect(onClick).not.toHaveBeenCalled();
    });

    it('does not call onClick when clicked', () => {
      const onClick = vi.fn();
      render(
        <Button isLoading onClick={onClick}>
          Save
        </Button>,
      );
      fireEvent.click(screen.getByRole('button'));
      expect(onClick).not.toHaveBeenCalled();
    });

    it('does not submit its form', () => {
      const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
      render(
        <form onSubmit={onSubmit}>
          <Button isLoading type='submit'>
            Save
          </Button>
        </form>,
      );
      fireEvent.click(screen.getByRole('button'));
      expect(onSubmit).not.toHaveBeenCalled();
    });

    it('calls onClick and submits its form once the work ends', () => {
      const onClick = vi.fn();
      const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
      render(
        <form onSubmit={onSubmit}>
          <Button isLoading={false} onClick={onClick} type='submit'>
            Save
          </Button>
        </form>,
      );
      fireEvent.click(screen.getByRole('button'));
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });

    it('keeps the native disabled attribute for an explicit disabled prop', () => {
      render(
        <Button disabled isLoading>
          Save
        </Button>,
      );
      expect(screen.getByRole('button')).toBeDisabled();
    });

    it('does not call onClick on a slotted root', () => {
      const onClick = vi.fn();
      render(
        <Button asChild isLoading onClick={onClick}>
          <a href='/path'>Link</a>
        </Button>,
      );
      fireEvent.click(screen.getByRole('link', { name: 'Link' }));
      expect(onClick).not.toHaveBeenCalled();
    });

    it.each<[string, typeof fireEvent.click, boolean, number]>([
      ['a click is ignored while loading', fireEvent.click, true, 0],
      ['a mousedown is ignored while loading', fireEvent.mouseDown, true, 0],
      ['a pointerdown is ignored while loading', fireEvent.pointerDown, true, 0],
      ['a click reaches the consumer when idle', fireEvent.click, false, 1],
      ['a mousedown reaches the consumer when idle', fireEvent.mouseDown, false, 1],
      ['a pointerdown reaches the consumer when idle', fireEvent.pointerDown, false, 1],
    ])('%s', (_case, fire, isLoading, calls) => {
      const handler = vi.fn();
      render(
        <Button
          isLoading={isLoading}
          onClick={handler}
          onMouseDown={handler}
          onPointerDown={handler}
        >
          Save
        </Button>,
      );
      fire(screen.getByRole('button'));
      expect(handler).toHaveBeenCalledTimes(calls);
    });

    it.each<[string, string, boolean, number, boolean]>([
      ['Enter is swallowed and prevented while loading', 'Enter', true, 0, true],
      ['Space is swallowed and prevented while loading', ' ', true, 0, true],
      [
        'Tab still reaches the consumer, not default-prevented, while loading',
        'Tab',
        true,
        1,
        false,
      ],
      [
        'ArrowDown still reaches the consumer, not default-prevented, while loading',
        'ArrowDown',
        true,
        1,
        false,
      ],
      ['Enter reaches the consumer, not default-prevented, when idle', 'Enter', false, 1, false],
      ['Space reaches the consumer, not default-prevented, when idle', ' ', false, 1, false],
    ])('keydown: %s', (_case, key, isLoading, calls, prevented) => {
      const onKeyDown = vi.fn();
      render(
        <Button isLoading={isLoading} onKeyDown={onKeyDown}>
          Save
        </Button>,
      );
      const wasNotPrevented = fireEvent.keyDown(screen.getByRole('button'), { key });
      expect(wasNotPrevented).toBe(!prevented);
      expect(onKeyDown).toHaveBeenCalledTimes(calls);
    });

    it('does not default-prevent mousedown or pointerdown, so a click focuses it', async () => {
      expect.hasAssertions();
      const user = userEvent.setup();
      render(<Button isLoading>Save</Button>);
      const button = screen.getByRole('button');
      expect(fireEvent.mouseDown(button)).toBe(true);
      expect(fireEvent.pointerDown(button)).toBe(true);
      await user.click(button);
      expect(button).toHaveFocus();
    });
  });

  it('leaves a slotted root its own markup, injecting neither an icon nor a spinner', () => {
    render(
      <Button asChild icon={Bookmark} isLoading>
        <a href='/path'>Link</a>
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'Link' });
    expect(link.innerHTML).not.toContain('data-slot="button-spinner"');
    expect(link).toHaveAttribute('aria-busy', 'true');
  });

  describe('aria-disabled', () => {
    it.each<[string, boolean, string]>([
      ['a slotted root, since it takes no disabled', true, 'link'],
      ['a native button, which stays focusable', false, 'button'],
    ])('marks %s disabled while it reports work', (_case, asChild, role) => {
      render(
        <Button asChild={asChild} isLoading>
          {asChild ? <a href='/path'>Link</a> : 'Save'}
        </Button>,
      );
      expect(screen.getByRole(role)).toHaveAttribute('aria-disabled', 'true');
    });

    it.each<[string, boolean, boolean]>([
      ['a native button that is not reporting work', false, false],
      ['a slotted root that is not reporting work', true, false],
    ])('leaves it alone on %s', (_case, asChild, isLoading) => {
      render(
        <Button asChild={asChild} isLoading={isLoading}>
          {asChild ? <a href='/path'>Link</a> : 'Save'}
        </Button>,
      );
      expect(screen.getByRole(asChild ? 'link' : 'button')).not.toHaveAttribute('aria-disabled');
    });

    it("carries a caller's own value where the button derives none", () => {
      render(
        <Button aria-disabled asChild>
          <a href='/path'>Link</a>
        </Button>,
      );
      expect(screen.getByRole('link', { name: 'Link' })).toHaveAttribute('aria-disabled', 'true');
    });

    it('raises it over a caller who announced otherwise, as the busy flag does', () => {
      render(
        <Button aria-disabled={false} asChild isLoading>
          <a href='/path'>Link</a>
        </Button>,
      );
      expect(screen.getByRole('link', { name: 'Link' })).toHaveAttribute('aria-disabled', 'true');
    });
  });

  describe('aria-busy', () => {
    it.each<[string, ButtonProps['aria-busy'], boolean, string]>([
      ['the flag alone raises it', undefined, true, 'true'],
      ['the flag wins over a false the caller set', false, true, 'true'],
      ['the flag wins over the string false the caller set', 'false', true, 'true'],
      ['a caller true stands with the flag down', true, false, 'true'],
      ['a caller false stands with the flag down', false, false, 'false'],
      ['a caller string true stands with the flag down', 'true', false, 'true'],
      ['a caller string false stands with the flag down', 'false', false, 'false'],
    ])('reports busy as %s', (_case, ariaBusy, isLoading, expected) => {
      render(
        <Button aria-busy={ariaBusy} isLoading={isLoading}>
          Save
        </Button>,
      );
      expect(screen.getByRole('button')).toHaveAttribute('aria-busy', expected);
    });

    it('leaves the attribute off when neither the flag nor the caller sets it', () => {
      render(<Button>Save</Button>);
      expect(screen.getByRole('button')).not.toHaveAttribute('aria-busy');
    });

    it('does not disable a button a caller marked busy by hand', () => {
      render(<Button aria-busy>Save</Button>);
      expect(screen.getByRole('button')).toBeEnabled();
    });

    it('marks a button the flag marks busy aria-disabled, whatever the caller announced', () => {
      render(
        <Button aria-busy={false} isLoading>
          Save
        </Button>,
      );
      expect(screen.getByRole('button')).toHaveAttribute('aria-disabled', 'true');
      expect(screen.getByRole('button')).toBeEnabled();
    });

    it('carries a caller value onto a slotted root', () => {
      render(
        <Button aria-busy asChild>
          <a href='/path'>Link</a>
        </Button>,
      );
      expect(screen.getByRole('link', { name: 'Link' })).toHaveAttribute('aria-busy', 'true');
    });
  });
});
