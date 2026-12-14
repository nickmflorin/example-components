import { cva } from 'class-variance-authority';

import type { VariantProps } from 'class-variance-authority';

import { ControlSize } from '../appearance/enums';
import { ControlHeightClasses, ControlMinHeightClasses } from '../appearance/sizes';
import { cn } from '../lib';

/**
 * Defines where a text-entry control's surface reads focus from, and the color its outline takes.
 */
export enum InputSurfaceFocus {
  Control = 'control',
  /**
   * A control inside a popup that focuses it on open, which draws no focus outline.
   */
  QuietControl = 'quiet-control',
  Self = 'self',
  Within = 'within',
}

const ControlInvalidOutlineClasses = cn(
  'has-[[data-slot][aria-invalid=true]]:outline-[1.5px]',
  'has-[[data-slot][aria-invalid=true]]:outline-offset-[-1.5px]',
  'has-[[data-slot][aria-invalid=true]]:outline-destructive',
);

const ControlOutlineShapeClasses = cn(
  'has-[[data-slot=input-group-control]:focus-visible]:outline-[1.5px]',
  'has-[[data-slot=input-group-control]:focus-visible]:outline-offset-[-1.5px]',
  ControlInvalidOutlineClasses,
);

const ControlOutlineClasses = cn(
  ControlOutlineShapeClasses,
  'not-has-[:focus-visible,[aria-invalid=true],:disabled]:hover:outline-primary/40',
  'has-[[data-slot=input-group-control]:focus-visible:not([aria-invalid=true])]:outline-primary/60',
);

/**
 * Defines the outline of a control drawn inside a popup that focuses it on open.
 *
 * The control shows no focus outline: it is focused every time the popup opens, so an outline would
 * stay drawn for as long as the popup is up, and the caret already marks focus.
 */
const QuietControlOutlineClasses = cn(
  'has-[[data-slot=input-group-control]:focus-visible:not([aria-invalid=true])]:outline-0',
  ControlInvalidOutlineClasses,
  'not-has-[:focus-visible,[aria-invalid=true],:disabled]:hover:outline-primary/40',
);

const SelfOutlineClasses = cn(
  'control-hover:outline-primary/40',
  'not-aria-invalid:focus-visible:outline-[1.5px]',
  'not-aria-invalid:focus-visible:outline-offset-[-1.5px]',
  'not-aria-invalid:focus-visible:outline-primary/60',
  'not-aria-invalid:aria-expanded:outline-[1.5px]',
  'not-aria-invalid:aria-expanded:outline-offset-[-1.5px]',
  'not-aria-invalid:aria-expanded:outline-primary/60',
  'not-disabled:not-aria-invalid:active:outline-[1.5px]',
  'not-disabled:not-aria-invalid:active:outline-offset-[-1.5px]',
  'not-disabled:not-aria-invalid:active:outline-primary/60',
  'aria-invalid:outline-[1.5px] aria-invalid:outline-offset-[-1.5px]',
  'aria-invalid:outline-destructive',
);

/**
 * Defines the surface every text-entry control is drawn on: the fill, the edge, the elevation and
 * the type it sets.
 *
 * Every control steps up to 16px on a coarse pointer, because iOS zooms the page when a focused
 * input's text is smaller than that and does not undo the zoom when focus leaves, so a control that
 * sets 14px unconditionally leaves the reader on a page they have to pinch back. That zoom follows
 * the input device rather than the viewport width, so the step keys on the pointer.
 */
export const inputSurfaceVariants = cva(
  cn(
    'rounded-md bg-input-background shadow-xs',
    'text-sm pointer-coarse:text-base',
    'transition-[color,box-shadow,outline-color]',
    'outline-solid outline-1 outline-offset-[-1px] outline-border',
  ),
  {
    defaultVariants: { focus: InputSurfaceFocus.Self },
    variants: {
      focus: {
        [InputSurfaceFocus.Control]: ControlOutlineClasses,
        [InputSurfaceFocus.QuietControl]: QuietControlOutlineClasses,
        [InputSurfaceFocus.Self]: SelfOutlineClasses,
        [InputSurfaceFocus.Within]: cn(
          'not-has-aria-invalid:not-has-disabled:not-focus-within:hover:outline-primary/40',
          'not-has-aria-invalid:focus-within:outline-[1.5px]',
          'not-has-aria-invalid:focus-within:outline-offset-[-1.5px]',
          'not-has-aria-invalid:focus-within:outline-primary/60',
          'has-aria-invalid:outline-[1.5px] has-aria-invalid:outline-offset-[-1.5px]',
          'has-aria-invalid:outline-destructive',
        ),
      },
    },
  },
);

const InputHeightClasses = {
  content: ControlMinHeightClasses,
  none: null,
  row: ControlHeightClasses,
} as const satisfies Record<string, null | Record<`${ControlSize}`, string>>;

/**
 * Defines the forms of height a text-entry control's surface can hold: a fixed row, a floor that
 * grows with its contents, or none.
 */
export type InputHeight = keyof typeof InputHeightClasses;

export interface InputSurfaceOptions extends Omit<
  VariantProps<typeof inputSurfaceVariants>,
  'height'
> {
  /**
   * The form of height the surface holds.
   *
   * @default 'row'
   */
  readonly height?: InputHeight;
  /**
   * The control size whose height the surface holds.
   *
   * @default 'md'
   */
  readonly size?: `${ControlSize}`;
}

/**
 * Builds the class string of a text-entry control's surface: the surface variants plus the height
 * form at the given control size.
 */
export const inputSurfaceClasses = ({
  height = 'row',
  size = ControlSize.Md,
  ...rest
}: InputSurfaceOptions = {}): string =>
  cn(inputSurfaceVariants(rest), InputHeightClasses[height]?.[size]);
