import { CheckboxSize, ControlSize, IconSize } from './enums';

/**
 * Defines the fixed height a control on one line holds at each size.
 */
export const ControlHeightClasses = {
  [ControlSize.Lg]: 'h-control-lg',
  [ControlSize.Md]: 'h-control-md',
  [ControlSize.Sm]: 'h-control-sm',
  [ControlSize.Xl]: 'h-control-xl',
  [ControlSize.Xs]: 'h-control-xs',
  [ControlSize.XsPlus]: 'h-control-xs-plus',
  [ControlSize.Xxs]: 'h-control-xxs',
} as const satisfies Record<`${ControlSize}`, string>;

/**
 * Defines the height, in pixels, a control on one line holds at each size.
 */
export const ControlHeightPixels = {
  [ControlSize.Lg]: 40,
  [ControlSize.Md]: 36,
  [ControlSize.Sm]: 32,
  [ControlSize.Xl]: 44,
  [ControlSize.Xs]: 28,
  [ControlSize.XsPlus]: 30,
  [ControlSize.Xxs]: 24,
} as const satisfies Record<`${ControlSize}`, number>;

const pixelDistance = (step: ControlSize, pixels: number): number =>
  Math.abs(ControlHeightPixels[step] - pixels);

/**
 * Resolves the control size whose height is nearest a pixel count, taking the smaller size on a
 * tie.
 *
 * The smaller size wins a tie by product decision, so that an icon sized from a pixel count halfway
 * between two steps takes the smaller one.
 */
export const nearestControlSize = (pixels: number): ControlSize =>
  Object.values(ControlSize).reduce((nearest, step) => {
    const gap = pixelDistance(step, pixels) - pixelDistance(nearest, pixels);
    if (gap === 0) {
      return ControlHeightPixels[step] < ControlHeightPixels[nearest] ? step : nearest;
    }
    return gap < 0 ? step : nearest;
  });

/**
 * Defines the floor a control that grows with its contents holds at each size.
 */
export const ControlMinHeightClasses = {
  [ControlSize.Lg]: 'min-h-control-lg',
  [ControlSize.Md]: 'min-h-control-md',
  [ControlSize.Sm]: 'min-h-control-sm',
  [ControlSize.Xl]: 'min-h-control-xl',
  [ControlSize.Xs]: 'min-h-control-xs',
  [ControlSize.XsPlus]: 'min-h-control-xs-plus',
  [ControlSize.Xxs]: 'min-h-control-xxs',
} as const satisfies Record<`${ControlSize}`, string>;

export const ControlSquareClasses = 'aspect-square w-auto';

/**
 * Defines the vertical padding a control's text sits inside at each size.
 */
export const ControlInsetClasses = {
  [ControlSize.Lg]: 'py-control-inset-lg',
  [ControlSize.Md]: 'py-control-inset-md',
  [ControlSize.Sm]: 'py-control-inset-sm',
  [ControlSize.Xl]: 'py-control-inset-xl',
  [ControlSize.Xs]: 'py-control-inset-xs',
  [ControlSize.XsPlus]: 'py-control-inset-xs-plus',
  [ControlSize.Xxs]: 'py-control-inset-xxs',
} as const satisfies Record<`${ControlSize}`, string>;

/**
 * Defines the line height a control's text holds at each size.
 */
export const ControlLeadingClasses = {
  [ControlSize.Lg]: 'leading-control-lg',
  [ControlSize.Md]: 'leading-control-md',
  [ControlSize.Sm]: 'leading-control-sm',
  [ControlSize.Xl]: 'leading-control-xl',
  [ControlSize.Xs]: 'leading-control-xs',
  [ControlSize.XsPlus]: 'leading-control-xs-plus',
  [ControlSize.Xxs]: 'leading-control-xxs',
} as const satisfies Record<`${ControlSize}`, string>;

/**
 * Defines the type size a control's text is set in at each size.
 */
export const ControlTextClasses = {
  [ControlSize.Lg]: 'text-base',
  [ControlSize.Md]: 'text-sm',
  [ControlSize.Sm]: 'text-sm',
  [ControlSize.Xl]: 'text-base',
  [ControlSize.Xs]: 'text-xs',
  [ControlSize.XsPlus]: 'text-sm',
  [ControlSize.Xxs]: 'text-xs',
} as const satisfies Record<`${ControlSize}`, string>;

/**
 * Defines the width and height an icon holds at each step of the icon size scale.
 */
export const IconSizeClasses = {
  [IconSize.Lg]: 'size-icon-lg',
  [IconSize.Md]: 'size-icon-md',
  [IconSize.Sm]: 'size-icon-sm',
  [IconSize.Xl]: 'size-icon-xl',
  [IconSize.Xs]: 'size-icon-xs',
} as const satisfies Record<`${IconSize}`, string>;

/**
 * Defines the classes a checkbox's box and its mark hold at each checkbox size.
 */
export const CheckboxSizeClasses = {
  [CheckboxSize.Lg]: { box: 'size-5.5 rounded-[7px] border-[1.5px]', mark: 'size-4' },
  [CheckboxSize.Md]: { box: 'size-5 rounded-[6px] border-[1.5px]', mark: 'size-3.5' },
  [CheckboxSize.Sm]: { box: 'size-4.5 rounded-[5px] border', mark: 'size-3.5' },
  [CheckboxSize.Xl]: { box: 'size-6 rounded-[8px] border-[1.5px]', mark: 'size-4.5' },
  [CheckboxSize.Xs]: { box: 'size-4 rounded-[4px] border', mark: 'size-3' },
} as const satisfies Record<`${CheckboxSize}`, { readonly box: string; readonly mark: string }>;

/**
 * Defines the checkbox size that matches each control size.
 */
export const ControlCheckboxSizes = {
  [ControlSize.Lg]: CheckboxSize.Lg,
  [ControlSize.Md]: CheckboxSize.Md,
  [ControlSize.Sm]: CheckboxSize.Sm,
  [ControlSize.Xl]: CheckboxSize.Xl,
  [ControlSize.Xs]: CheckboxSize.Xs,
  [ControlSize.XsPlus]: CheckboxSize.Sm,
  [ControlSize.Xxs]: CheckboxSize.Xs,
} as const satisfies Record<`${ControlSize}`, CheckboxSize>;

/**
 * Defines the icon size a control holds at each size when the caller names none.
 */
export const ControlIconSizes = {
  [ControlSize.Lg]: IconSize.Md,
  [ControlSize.Md]: IconSize.Md,
  [ControlSize.Sm]: IconSize.Sm,
  [ControlSize.Xl]: IconSize.Lg,
  [ControlSize.Xs]: IconSize.Sm,
  [ControlSize.XsPlus]: IconSize.Md,
  [ControlSize.Xxs]: IconSize.Xs,
} as const satisfies Record<`${ControlSize}`, IconSize>;
