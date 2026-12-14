import { ColorVariant, ControlSize } from '../../appearance/enums';
import {
  ControlHeightClasses,
  ControlInsetClasses,
  ControlTextClasses,
} from '../../appearance/sizes';
import { cn } from '../../lib/class-names';

const ButtonInlinePadding = 'px-(--button-padding-x)';

const ButtonGapClasses = {
  [ControlSize.Lg]: 'gap-2',
  [ControlSize.Md]: 'gap-2',
  [ControlSize.Sm]: 'gap-1.5',
  [ControlSize.Xl]: 'gap-2.5',
  [ControlSize.Xs]: 'gap-1',
  [ControlSize.XsPlus]: 'gap-1.5',
  [ControlSize.Xxs]: 'gap-1',
} as const satisfies Record<`${ControlSize}`, string>;

const labelledControl = (size: `${ControlSize}`): string =>
  cn(ControlHeightClasses[size], ControlInsetClasses[size], ControlTextClasses[size]);

/**
 * Defines the classes that size a labelled button at each control size.
 *
 * The record carries no line-height class: tailwind-merge drops a line-height class whenever a
 * later font-size class follows it, so a caller's text class would erase the button's line box.
 */
export const ButtonSizeClasses = {
  [ControlSize.Lg]: cn(
    labelledControl(ControlSize.Lg),
    ButtonGapClasses[ControlSize.Lg],
    ButtonInlinePadding,
    '[--button-padding-x:calc(var(--spacing)*6)]',
    'has-[>svg]:[--button-padding-x:calc(var(--spacing)*4)]',
  ),
  [ControlSize.Md]: cn(
    labelledControl(ControlSize.Md),
    ButtonGapClasses[ControlSize.Md],
    ButtonInlinePadding,
    '[--button-padding-x:calc(var(--spacing)*4)]',
    'has-[>svg]:[--button-padding-x:calc(var(--spacing)*3)]',
  ),
  [ControlSize.Sm]: cn(
    labelledControl(ControlSize.Sm),
    ButtonGapClasses[ControlSize.Sm],
    ButtonInlinePadding,
    '[--button-padding-x:calc(var(--spacing)*3)]',
    'has-[>svg]:[--button-padding-x:calc(var(--spacing)*2.5)]',
  ),
  [ControlSize.Xl]: cn(
    labelledControl(ControlSize.Xl),
    ButtonGapClasses[ControlSize.Xl],
    ButtonInlinePadding,
    '[--button-padding-x:calc(var(--spacing)*6)]',
    'has-[>svg]:[--button-padding-x:calc(var(--spacing)*5)]',
  ),
  [ControlSize.Xs]: cn(
    labelledControl(ControlSize.Xs),
    ButtonGapClasses[ControlSize.Xs],
    ButtonInlinePadding,
    '[--button-padding-x:calc(var(--spacing)*2.5)]',
    'has-[>svg]:[--button-padding-x:calc(var(--spacing)*2)]',
  ),
  [ControlSize.XsPlus]: cn(
    labelledControl(ControlSize.XsPlus),
    ButtonGapClasses[ControlSize.XsPlus],
    ButtonInlinePadding,
    '[--button-padding-x:calc(var(--spacing)*3)]',
    'has-[>svg]:[--button-padding-x:calc(var(--spacing)*2.5)]',
  ),
  [ControlSize.Xxs]: cn(
    labelledControl(ControlSize.Xxs),
    ButtonGapClasses[ControlSize.Xxs],
    ButtonInlinePadding,
    '[--button-padding-x:calc(var(--spacing)*2)]',
    'has-[>svg]:[--button-padding-x:calc(var(--spacing)*1.5)]',
  ),
} as const satisfies Record<`${ControlSize}`, string>;

/**
 * Defines the classes that size a bare button at each control size, with no line-height class for
 * the reason {@link ButtonSizeClasses} gives.
 */
export const BareButtonSizeClasses = {
  [ControlSize.Lg]: cn(ControlTextClasses[ControlSize.Lg], ButtonGapClasses[ControlSize.Lg]),
  [ControlSize.Md]: cn(ControlTextClasses[ControlSize.Md], ButtonGapClasses[ControlSize.Md]),
  [ControlSize.Sm]: cn(ControlTextClasses[ControlSize.Sm], ButtonGapClasses[ControlSize.Sm]),
  [ControlSize.Xl]: cn(ControlTextClasses[ControlSize.Xl], ButtonGapClasses[ControlSize.Xl]),
  [ControlSize.Xs]: cn(ControlTextClasses[ControlSize.Xs], ButtonGapClasses[ControlSize.Xs]),
  [ControlSize.XsPlus]: cn(
    ControlTextClasses[ControlSize.XsPlus],
    ButtonGapClasses[ControlSize.XsPlus],
  ),
  [ControlSize.Xxs]: cn(ControlTextClasses[ControlSize.Xxs], ButtonGapClasses[ControlSize.Xxs]),
} as const satisfies Record<`${ControlSize}`, string>;

/**
 * Defines how a button of each color variant is sized.
 */
export const ButtonVariantSizing = {
  [ColorVariant.Bare]: 'bare',
  [ColorVariant.Ghost]: 'boxed',
  [ColorVariant.Inline]: 'inline',
  [ColorVariant.Outlined]: 'boxed',
  [ColorVariant.Raised]: 'boxed',
  [ColorVariant.Soft]: 'boxed',
  [ColorVariant.Solid]: 'boxed',
} as const satisfies Record<`${ColorVariant}`, 'bare' | 'boxed' | 'inline'>;
