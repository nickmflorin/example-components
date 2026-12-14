import type { FC } from 'react';

import type { FontSize } from '../../../appearance/enums';
import type { IconSource } from '../../../lib/icons';
import type { BaseButtonProps } from '../BaseButton';
import type { VariantProps } from 'class-variance-authority';

import { FontWeight } from '../../../appearance/enums';
import { FontSizeClasses } from '../../../appearance/fonts';
import { mergeAxes } from '../../../appearance/precedence';
import { WeightClasses } from '../../../appearance/weights';
import { cn } from '../../../lib';
import { iconRenders } from '../../../lib/icons';
import { Spinner } from '../../loading/Spinner';
import { BaseButton } from '../BaseButton';

import { ButtonLoadingContext } from './button-loading-context';
import { ButtonIcon } from './ButtonIcon';
import { buttonVariants } from './variants';

/**
 * Defines the treatment a button wears while the fallback spinner reports its work, the tier that
 * runs for a caller who declared no icon of its own.
 *
 * The label is hidden through `-webkit-text-fill-color` rather than `text-transparent`, because a
 * Lucide spinner strokes itself in `currentColor`: setting `color` would take the spinner with the
 * text, while the fill property hides glyphs and leaves `color`, and so the spinner, intact.
 *
 * Every rule is guarded on `:has([data-slot=button-icon])`, which is how the tier stands down for a
 * caller who placed a {@link ButtonIcon} in its markup. The attribute is a literal on both sides
 * because Tailwind extracts class names from source text and cannot read a constant.
 */
const FallbackSpinnerClasses = cn(
  'relative',
  '[&:not(:has([data-slot=button-icon]))]:[-webkit-text-fill-color:transparent]',
  '[&:not(:has([data-slot=button-icon]))>svg]:invisible',
  '[&:has([data-slot=button-icon])_[data-slot=button-spinner]]:hidden',
);

const FallbackSpinnerOverlayClasses = 'absolute inset-0 flex items-center justify-center';

/**
 * Defines the props of the legacy button.
 *
 * @deprecated
 *   Use {@link ButtonProps} or {@link IconButtonProps} from 'example-components/components/buttons'.
 */
export interface ButtonProps extends BaseButtonProps, VariantProps<typeof buttonVariants> {
  readonly fontSize?: `${FontSize}`;
  readonly fontWeight?: `${FontWeight}`;
  /**
   * The icon the button renders beside its label, as the component itself or as rendered output.
   *
   * Declaring the icon through this prop is what lets the button put the spinner exactly where the
   * icon was and leave the label readable.
   */
  readonly icon?: IconSource;
  /**
   * The side of the label that {@link ButtonProps.icon} sits on.
   *
   * @default 'left'
   */
  readonly iconPosition?: 'left' | 'right';
  /**
   * Whether the button is reporting work: it is marked busy and ignores its clicks while it stays
   * focusable, and a spinner takes over from whichever icon the caller declared, or from the label
   * itself, at the width the button already had, when it declared none.
   *
   * The flag raises `aria-busy` rather than owning it: a caller still reporting the state by hand
   * keeps whatever it sets, so a control that has not moved onto this flag announces itself as it
   * always did.
   *
   * Under `asChild` the spinner reaches the caller's markup only through a {@link ButtonIcon}
   * placed inside it, because Radix's `Slot` admits one child and the button injects neither an
   * icon nor the overlay. A slotted button carrying no such child therefore shows no spinner,
   * though it still dims and stops taking pointer events. The state is carried by `aria-disabled`,
   * and the button ignores a click, keyboard activation included, the slotted child's own handler
   * among them.
   *
   * @default false
   */
  readonly isLoading?: boolean;
}

/**
 * Returns whether a button reports its work with the fallback spinner, which is the tier that runs
 * for a caller left with no icon for the spinner to take the place of.
 *
 * The question is whether an icon *renders*, not whether one was passed: `icon` admits any node, so
 * `null`, `false` and a blank string all arrive as legitimate values that put nothing on the page.
 * Testing for presence instead would leave a button showing neither an icon nor a spinner.
 *
 * A slotted root rules the tier out. Radix's Slot admits exactly one child, so neither an injected
 * icon nor the overlay can join the markup the caller passed; a {@link ButtonIcon} the caller
 * placed in that markup still swaps itself, which is the tier that composes with `asChild`.
 *
 * @param {Pick<ButtonProps, 'asChild' | 'icon' | 'isLoading'>} button
 *   Whether the button is reporting work, the icon it declared, and whether it renders through a
 *   slot.
 *
 * @returns {boolean} Whether the button renders the fallback spinner and the treatment behind it.
 */
const isFallbackSpinnerVisible = ({
  asChild,
  icon,
  isLoading,
}: Pick<ButtonProps, 'asChild' | 'icon' | 'isLoading'>): boolean =>
  isLoading === true && !iconRenders(icon) && asChild !== true;

/**
 * @deprecated Use {@link Button} or {@link IconButton} from 'example-components/components/buttons'.
 */
export const Button: FC<ButtonProps> = ({
  asChild = false,
  children,
  className,
  fontSize,
  fontWeight,
  icon,
  iconPosition = 'left',
  isLoading = false,
  size = 'default',
  variant = 'default',
  ...props
}) => {
  const hasIcon = iconRenders(icon);
  const isIconLeading = iconPosition === 'left';
  const isIconTrailing = iconPosition === 'right';
  const hasFallbackSpinner = isFallbackSpinnerVisible({ asChild, icon, isLoading });
  return (
    /* eslint-disable-next-line @eslint-react/no-context-provider, no-restricted-syntax --
       an app pins React 18 and reaches this module through
       `example-components/components/react-18`, which re-exports `Button`. Rendering a context directly is
       React 19 only, so the `.Provider` form is the only one that runs under both majors. */
    <ButtonLoadingContext.Provider value={isLoading}>
      <BaseButton
        asChild={asChild}
        className={cn(
          { [FallbackSpinnerClasses]: hasFallbackSpinner },
          buttonVariants({
            className: cn(
              mergeAxes('Button', className, {
                fontWeight: {
                  fallback: FontWeight.Medium,
                  record: WeightClasses,
                  value: fontWeight,
                },
              }),
              fontSize === undefined ? null : FontSizeClasses[fontSize],
            ),
            size,
            variant,
          }),
        )}
        data-size={size}
        data-slot='button'
        data-variant={variant}
        isLoading={isLoading}
        {...props}
      >
        {asChild ? (
          children
        ) : (
          <>
            {hasIcon && isIconLeading ? <ButtonIcon icon={icon} /> : null}
            {children}
            {hasIcon && isIconTrailing ? <ButtonIcon icon={icon} /> : null}
            {hasFallbackSpinner ? (
              <span
                aria-hidden
                className={FallbackSpinnerOverlayClasses}
                data-slot='button-spinner'
              >
                <Spinner />
              </span>
            ) : null}
          </>
        )}
      </BaseButton>
    </ButtonLoadingContext.Provider>
  );
};
