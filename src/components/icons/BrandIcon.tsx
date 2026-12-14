import type { FC, SVGProps } from 'react';

import { cn } from '../../lib';

export type BrandIconProps = SVGProps<SVGSVGElement> & {
  readonly size?: number | string;
};

type BrandIconComponentProps = BrandIconProps & {
  /**
   * The grid the mark's paths are drawn on.
   *
   * @default '0 0 24 24'
   */
  readonly viewBox?: string;
};

/**
 * Resolves the rendered width attribute for a mark, from its viewBox's own proportions.
 *
 * The width and height attributes are what a browser derives an svg's intrinsic aspect ratio from,
 * so a square pair under a wide viewBox, such as the wordmark's 758x104, declares a square image
 * with the mark letterboxed inside it, and CSS `h-auto` then resolves a square box however wide the
 * consumer sizes it.
 */
const resolveBrandIconWidth = (size: number | string, viewBox: string): number | string => {
  const bounds = viewBox.trim().split(/\s+/).map(Number);
  const boxWidth = bounds.at(2);
  const boxHeight = bounds.at(3);
  if (
    typeof size !== 'number' ||
    boxWidth === undefined ||
    boxHeight === undefined ||
    !Number.isFinite(boxWidth) ||
    !Number.isFinite(boxHeight) ||
    boxWidth <= 0 ||
    boxHeight <= 0
  ) {
    return size;
  }
  return Math.round((size * boxWidth * 100) / boxHeight) / 100;
};

export const BrandIcon: FC<BrandIconComponentProps> = ({
  children,
  className,
  size = 24,
  viewBox = '0 0 24 24',
  ...props
}) => {
  const ariaLabel = props['aria-label'];
  return (
    <svg
      aria-hidden={ariaLabel ? undefined : true}
      className={cn(className)}
      fill='none'
      height={size}
      role={ariaLabel ? 'img' : undefined}
      viewBox={viewBox}
      width={resolveBrandIconWidth(size, viewBox)}
      xmlns='http://www.w3.org/2000/svg'
      {...props}
    >
      {children}
    </svg>
  );
};
