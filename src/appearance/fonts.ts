import { FontFamily, FontSize } from './enums';

export const FontFamilyClasses = {
  [FontFamily.InstrumentSans]: 'font-instrument',
  [FontFamily.Montserrat]: 'font-sans',
} as const satisfies Record<`${FontFamily}`, string>;

/**
 * Defines the text-size utility that sets a label in each {@link FontSize}.
 */
export const FontSizeClasses = {
  [FontSize.Sm]: 'text-sm',
  [FontSize.Xs]: 'text-xs',
  [FontSize.XsPlus]: 'text-[13px]/5',
} as const satisfies Record<`${FontSize}`, string>;
