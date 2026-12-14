import type { ComponentProps, FC, ReactNode } from 'react';

import { motion } from 'motion/react';

import { usePrefersReducedMotion } from '../../../hooks/use-prefers-reduced-motion';
import { cn } from '../../../lib';
import { flattenChildren } from '../../../lib/react/react-nodes';

export interface LayoutHeaderProps extends Omit<ComponentProps<'header'>, 'children'> {
  readonly actions?: readonly ReactNode[];
  readonly brand?: ReactNode;
  /**
   * Classes merged onto the box holding the brand, for a consumer to place it within the bar.
   */
  readonly brandClassName?: string;
  /**
   * The height the bar is pinned to, written inline so a consumer can set it per surface.
   *
   * @default 60
   */
  readonly height?: `${number}px` | number;
  /**
   * Content placed before the brand, for a control that belongs to the surface rather than to the
   * application, such as the one that opens a section rail on a viewport with nowhere to dock it.
   */
  readonly leading?: ReactNode;
  /**
   * A value naming the arrangement the leading content is in, where a surface has more than one,
   * such as the viewport width below which it hides its control.
   */
  readonly leadingLayoutKey?: string;
}

const BrandTransition = { duration: 0.1, ease: 'easeInOut' } as const;

/**
 * Builds the value the brand's position is measured against.
 *
 * The key and the presence of leading content are both carried, rather than the key standing in for
 * the presence: a surface that names an arrangement can still add and remove its control, and a key
 * alone would leave the brand jumping the first time it did.
 */
const brandLayoutDependency = (hasLeading: boolean, leadingLayoutKey?: string): string =>
  `${String(hasLeading)}:${leadingLayoutKey ?? ''}`;

const LeadingRow: FC<ComponentProps<'div'>> = ({ className, ...props }) => (
  <div
    {...props}
    className={cn('flex shrink-0 grow items-center gap-1 self-stretch', className)}
    data-slot='layout-header-leading-row'
  />
);

export const LayoutHeader: FC<LayoutHeaderProps> = ({
  actions,
  brand,
  brandClassName,
  className,
  height = 60,
  leading,
  leadingLayoutKey,
  ...props
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const renderableActions = flattenChildren(actions);
  const hasLeading = leading !== undefined && leading !== null;
  return (
    <header
      {...props}
      className={cn(
        'flex shrink-0 items-center gap-3',
        'border-b border-surface-raised-border bg-surface-raised pr-4 pl-2 py-2',
        { 'pl-4': !hasLeading },
        className,
      )}
      data-slot='layout-header'
      style={{ ...props.style, height: typeof height === 'number' ? `${height}px` : height }}
    >
      <LeadingRow>
        {hasLeading ? (
          <div className='flex shrink-0 items-center' data-slot='layout-header-leading'>
            {leading}
          </div>
        ) : null}
        {brand === undefined || brand === null ? null : (
          <motion.div
            className={cn('flex min-w-0 items-center self-stretch', brandClassName)}
            data-slot='layout-header-brand'
            layout={prefersReducedMotion ? false : 'position'}
            layoutDependency={brandLayoutDependency(hasLeading, leadingLayoutKey)}
            transition={BrandTransition}
          >
            {brand}
          </motion.div>
        )}
      </LeadingRow>
      {renderableActions.length === 0 ? null : (
        <div className='ml-auto flex items-center gap-3'>{renderableActions}</div>
      )}
    </header>
  );
};
