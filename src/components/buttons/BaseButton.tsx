import type { ComponentProps, FC } from 'react';

import { Slot } from '@radix-ui/react-slot';

import type { VariantProps } from 'class-variance-authority';

import { cn } from '../../lib';

import { baseButtonVariants } from './style';

export interface BaseButtonProps
  extends ComponentProps<'button'>, VariantProps<typeof baseButtonVariants> {
  /**
   * The `aria-busy` state the control reports in the HTML.
   *
   * The prop is only needed when {@link BaseButtonProps.isLoading} is not used, because that flag
   * sets `aria-busy` to true itself while the control is loading.
   */
  readonly 'aria-busy'?: ComponentProps<'button'>['aria-busy'];
  readonly asChild?: boolean;
  /**
   * The disabled look a slotted trigger asks for, which the control keeps beside its own disabled
   * states rather than overwriting.
   */
  readonly 'data-disabled'?: '' | 'false' | 'true' | boolean;
  /**
   * Whether the control is reporting work, which marks it busy and `aria-disabled` while it stays
   * focusable.
   *
   * A loading control ignores clicks, pointer-down presses and mouse-down presses, so the
   * consumer's handlers for them are not called. It also ignores the Enter and Space keys, which it
   * default-prevents without calling the consumer's `onKeyDown`. It does not take `disabled`,
   * because a disabled button drops keyboard focus to the page body. Under `asChild`, the slotted
   * child's own `onClick` is not called either, and the click's default action is prevented.
   *
   * @default false
   */
  readonly isLoading?: boolean;
  /**
   * Whether the control takes a slight nudge while it is held down.
   *
   * @default false
   */
  readonly isPressable?: boolean;
}

/**
 * Resolves the value of the {@link BaseButton}'s `aria-busy` attribute from the caller's own value
 * and {@link BaseButtonProps.isLoading}.
 *
 * The caller's value is preserved as given, a string included, because React types `aria-busy` as
 * `boolean | 'true' | 'false'` and a truthy test would read `'false'` as true.
 */
const isAriaBusy = ({
  'aria-busy': ariaBusy,
  isLoading,
}: Pick<BaseButtonProps, 'aria-busy' | 'isLoading'>): BaseButtonProps['aria-busy'] =>
  isLoading === true ? true : ariaBusy;

/**
 * Resolves the value of the {@link BaseButton}'s `aria-disabled` attribute the way
 * {@link isAriaBusy} resolves its own: the flag wins where it is set, and a caller's value carries
 * wherever the control derives none.
 *
 * Every loading button raises it, native or slotted, because a loading button stays focusable
 * rather than taking `disabled`: a natively disabled button drops keyboard focus to the page body
 * when it starts loading. A slotted root could not take `disabled` in any case, since an anchor has
 * none, so without this it would report itself busy while behaving exactly as it did idle.
 */
const isAriaDisabled = ({
  'aria-disabled': ariaDisabled,
  isLoading,
}: Pick<BaseButtonProps, 'aria-disabled' | 'isLoading'>): BaseButtonProps['aria-disabled'] =>
  isLoading === true ? true : ariaDisabled;

const DataDisabledStates = { '': true, false: false, true: true } as const satisfies Record<
  `${NonNullable<BaseButtonProps['data-disabled']>}`,
  boolean
>;

const isDataDisabled = ({
  'aria-disabled': ariaDisabled,
  'data-disabled': dataDisabled,
  disabled,
}: Pick<BaseButtonProps, 'aria-disabled' | 'data-disabled' | 'disabled'>): true | undefined =>
  disabled === true ||
  ariaDisabled === true ||
  ariaDisabled === 'true' ||
  (dataDisabled !== undefined && DataDisabledStates[`${dataDisabled}`])
    ? true
    : undefined;

export const BaseButton: FC<BaseButtonProps> = ({
  asChild = false,
  className,
  isLoading = false,
  isPressable = false,
  onClick,
  onClickCapture,
  onKeyDown,
  onMouseDown,
  onPointerDown,
  ...props
}) => {
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      className={cn(baseButtonVariants({ isPressable }), className)}
      data-slot='base-button'
      {...props}
      aria-busy={isAriaBusy({ 'aria-busy': props['aria-busy'], isLoading })}
      aria-disabled={isAriaDisabled({
        'aria-disabled': props['aria-disabled'],
        isLoading,
      })}
      data-disabled={isDataDisabled(props)}
      data-focus-ring=''
      data-loading={isLoading || undefined}
      onClick={event => {
        if (isLoading) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}
      onClickCapture={event => {
        if (isLoading && asChild) {
          event.preventDefault();
          event.stopPropagation();
          return;
        }
        onClickCapture?.(event);
      }}
      onKeyDown={event => {
        if (isLoading && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          return;
        }
        onKeyDown?.(event);
      }}
      onMouseDown={event => {
        if (isLoading) {
          return;
        }
        onMouseDown?.(event);
      }}
      onPointerDown={event => {
        if (isLoading) {
          return;
        }
        onPointerDown?.(event);
      }}
    />
  );
};
