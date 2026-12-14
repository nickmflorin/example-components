import type { ComponentProps, FC } from 'react';

import { Slot } from '@radix-ui/react-slot';

import { cn } from '../../lib';

export interface FrostedSurfaceProps extends ComponentProps<'div'> {
  /**
   * Whether the material is applied to the child element instead of a `div` of its own.
   *
   * @default false
   */
  readonly asChild?: boolean;
}

/**
 * Renders the design system's frosted material: a translucent wash over a blurred, saturated
 * backdrop.
 *
 * The surface carries no chrome (no radius, border or size), so a caller shapes it through
 * `className`.
 */
export const FrostedSurface: FC<FrostedSurfaceProps> = ({
  asChild = false,
  className,
  ...props
}) => {
  const Component = asChild ? Slot : 'div';
  return (
    <Component
      {...props}
      className={cn(
        'bg-linear-to-b from-white/28 to-[#f8f8f8]/16',
        'dark:from-[#9d9d9c]/10 dark:to-[#1d2026]/5',
        'backdrop-blur-[14px] backdrop-saturate-150',
        'shadow-[inset_0_0_120px_rgba(255,255,255,0.3)]',
        'dark:shadow-[inset_0_0_120px_rgba(255,255,255,0.12)]',
        className,
      )}
      data-slot='frosted-surface'
    />
  );
};
