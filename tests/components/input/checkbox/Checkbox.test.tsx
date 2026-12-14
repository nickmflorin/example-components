import type { ComponentProps } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { CheckboxSize, Color, ControlSize } from '../../../../src/appearance/enums';
import { CheckboxSizeClasses, ControlCheckboxSizes } from '../../../../src/appearance/sizes';

vi.mock('lucide-react', async importOriginal => ({
  ...(await importOriginal<typeof import('lucide-react')>()),
  CheckIcon: (props: ComponentProps<'svg'>) => <svg {...props} data-testid='check-icon' />,
  MinusIcon: (props: ComponentProps<'svg'>) => <svg {...props} data-testid='minus-icon' />,
}));

const { Checkbox } = await import('../../../../src/components/input/checkbox/Checkbox');

const classTokens = (classes: string): string[] => classes.split(' ');

describe('Checkbox', () => {
  it('renders a checkbox with data-slot', () => {
    render(<Checkbox />);
    const box = screen.getByRole('checkbox');
    expect(box).toHaveAttribute('data-slot', 'checkbox');
    expect(box).toHaveAttribute('data-state', 'unchecked');
  });

  it('toggles checked state on click', () => {
    render(<Checkbox />);
    const box = screen.getByRole('checkbox');
    fireEvent.click(box);
    expect(box).toHaveAttribute('data-state', 'checked');
  });

  it('merges a custom className', () => {
    render(<Checkbox className='my-box' />);
    expect(screen.getByRole('checkbox')).toHaveClass('my-box');
  });

  it('renders a minus indicator in the indeterminate state', () => {
    render(<Checkbox checked='indeterminate' />);
    const box = screen.getByRole('checkbox');
    expect(box).toHaveAttribute('data-state', 'indeterminate');
    expect(box).toHaveAttribute('aria-checked', 'mixed');
    expect(screen.getByTestId('minus-icon')).toBeInTheDocument();
    expect(screen.queryByTestId('check-icon')).not.toBeInTheDocument();
  });

  it('renders a check indicator in the checked state', () => {
    render(<Checkbox checked />);
    expect(screen.getByTestId('check-icon')).toBeInTheDocument();
    expect(screen.queryByTestId('minus-icon')).not.toBeInTheDocument();
  });
});

describe('Checkbox color', () => {
  it('carries the primary solid color attributes without a color', () => {
    render(<Checkbox />);
    const box = screen.getByRole('checkbox');
    expect(box).toHaveAttribute('data-color', Color.Primary);
    expect(box).toHaveAttribute('data-variant', 'solid');
  });

  it('carries the color it is given', () => {
    render(<Checkbox color={Color.Error} />);
    expect(screen.getByRole('checkbox')).toHaveAttribute('data-color', Color.Error);
  });
});

describe('Checkbox default look', () => {
  it('takes its border and background from the theme checkbox tokens while unchecked', () => {
    render(<Checkbox />);
    expect(screen.getByRole('checkbox')).toHaveClass(
      'data-[state=unchecked]:border-checkbox-border',
      'data-[state=unchecked]:bg-checkbox-background',
    );
  });

  it('changes its border and background on hover only while unchecked', () => {
    render(<Checkbox />);
    expect(screen.getByRole('checkbox')).toHaveClass(
      'data-[state=unchecked]:control-hover:border-checkbox-border-hover',
      'data-[state=unchecked]:control-hover:bg-checkbox-background-hover',
    );
  });

  it('no longer takes the muted border or the dark input background', () => {
    render(<Checkbox />);
    const box = screen.getByRole('checkbox');
    expect(box).not.toHaveClass('border-muted-foreground');
    expect(box).not.toHaveClass('dark:bg-input/30');
  });

  it.each<[string, string, string]>([
    [
      'border',
      'data-[state=unchecked]:border-red-500',
      'data-[state=unchecked]:border-checkbox-border',
    ],
    [
      'background',
      'data-[state=unchecked]:bg-red-500',
      'data-[state=unchecked]:bg-checkbox-background',
    ],
  ])(
    'lets a caller unchecked %s color replace the unchecked default of the same kind',
    (_label, callerClass, defaultClass) => {
      render(<Checkbox className={callerClass} />);
      const box = screen.getByRole('checkbox');
      expect(box).toHaveClass(callerClass);
      expect(box).not.toHaveClass(defaultClass);
    },
  );

  it.each<[string, string, string]>([
    ['border', 'border-red-500', 'data-[state=unchecked]:border-checkbox-border'],
    ['background', 'bg-red-500', 'data-[state=unchecked]:bg-checkbox-background'],
  ])(
    'keeps the unchecked default beside a caller %s color that names no state',
    (_label, callerClass, defaultClass) => {
      render(<Checkbox className={callerClass} />);
      expect(screen.getByRole('checkbox')).toHaveClass(callerClass, defaultClass);
    },
  );
});

describe('Checkbox size', () => {
  it('takes the md box classes without a size', () => {
    render(<Checkbox />);
    expect(screen.getByRole('checkbox')).toHaveClass(
      ...classTokens(CheckboxSizeClasses[CheckboxSize.Md].box),
    );
  });

  it.each<[string, CheckboxSize]>(Object.values(CheckboxSize).map(size => [size, size]))(
    'takes the %s box classes and none of the md-only ones',
    (_label, size) => {
      render(<Checkbox size={size} />);
      const box = screen.getByRole('checkbox');
      const ownTokens = classTokens(CheckboxSizeClasses[size].box);
      expect(box).toHaveClass(...ownTokens);
      const mdOnlyTokensPresent = classTokens(CheckboxSizeClasses[CheckboxSize.Md].box).filter(
        mdToken => !ownTokens.includes(mdToken) && box.classList.contains(mdToken),
      );
      expect(mdOnlyTokensPresent).toStrictEqual([]);
    },
  );

  it('lets a caller size class replace the default box size without a size prop', () => {
    render(<Checkbox className='size-8' />);
    const box = screen.getByRole('checkbox');
    expect(box).toHaveClass('size-8');
    expect(box).not.toHaveClass('size-5');
  });

  it('keeps the md mark when only a caller size class sizes the box', () => {
    render(<Checkbox checked className='size-8' />);
    expect(screen.getByTestId('check-icon')).toHaveClass(CheckboxSizeClasses[CheckboxSize.Md].mark);
  });

  it('draws the md mark without a size', () => {
    render(<Checkbox checked />);
    expect(screen.getByTestId('check-icon')).toHaveClass(CheckboxSizeClasses[CheckboxSize.Md].mark);
  });

  it.each<[string, CheckboxSize]>(Object.values(CheckboxSize).map(size => [size, size]))(
    'draws the %s mark with the %s size',
    (_label, size) => {
      render(<Checkbox checked size={size} />);
      expect(screen.getByTestId('check-icon')).toHaveClass(CheckboxSizeClasses[size].mark);
    },
  );

  it('draws the sized mark in the indeterminate state', () => {
    render(<Checkbox checked='indeterminate' size={CheckboxSize.Xl} />);
    expect(screen.getByTestId('minus-icon')).toHaveClass(CheckboxSizeClasses[CheckboxSize.Xl].mark);
  });
});

describe('ControlCheckboxSizes', () => {
  it('maps every control size to a checkbox size', () => {
    expect(ControlCheckboxSizes).toStrictEqual({
      [ControlSize.Lg]: CheckboxSize.Lg,
      [ControlSize.Md]: CheckboxSize.Md,
      [ControlSize.Sm]: CheckboxSize.Sm,
      [ControlSize.Xl]: CheckboxSize.Xl,
      [ControlSize.Xs]: CheckboxSize.Xs,
      [ControlSize.XsPlus]: CheckboxSize.Sm,
      [ControlSize.Xxs]: CheckboxSize.Xs,
    });
  });
});
