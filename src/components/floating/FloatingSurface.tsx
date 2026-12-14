import type { ComponentProps, CSSProperties, FC, ReactNode } from 'react';

import type { VariantProps } from 'class-variance-authority';

import { cn } from '../../lib';
import { PageBlockEndGutterContext, PageContext } from '../layout/pages/context';
import { Section } from '../layout/sections/Section';
import { SectionGap } from '../layout/sections/types';

import { PopoverSurfaceVariants } from './style/variants';
import { FloatingWidth } from './types';

/**
 * Defines the padding a {@link FloatingSurface} sets around its content.
 */
export type FloatingSurfacePadding = NonNullable<
  VariantProps<typeof PopoverSurfaceVariants>['padding']
>;

const FloatingWidthClasses = {
  [FloatingWidth.Content]: 'w-max min-w-(--anchor-width)',
  [FloatingWidth.Lg]: 'w-96',
  [FloatingWidth.Md]: 'w-72',
  [FloatingWidth.Sm]: 'w-56',
  [FloatingWidth.Trigger]: 'w-(--anchor-width)',
} as const satisfies Record<`${FloatingWidth}`, string>;

export interface FloatingSurfaceProps extends Omit<ComponentProps<'div'>, 'children'> {
  readonly children: ReactNode;
  readonly footer?: ReactNode;
  readonly header?: ReactNode;
  readonly padding?: FloatingSurfacePadding;
  /**
   * The width the surface takes, against the trigger that anchors it, as a named fixed size or as a
   * number of pixels.
   *
   * Matching the trigger is the product's contract for a popup: by default a popup is exactly as
   * wide as its trigger, and one sized to its content grows past the trigger but never narrower.
   *
   * @default FloatingWidth.Trigger
   */
  readonly width?: `${FloatingWidth}` | number;
}

const floatingWidthAttributes = (
  width: `${FloatingWidth}` | number,
  style: CSSProperties | undefined,
) => {
  if (typeof width === 'number') {
    return { className: undefined, style: { width, ...style } };
  }
  return { className: FloatingWidthClasses[width], style };
};

export const FloatingSurface: FC<FloatingSurfaceProps> = ({
  children,
  footer,
  header,
  padding = 'menu',
  width = FloatingWidth.Trigger,
  ...props
}) => {
  const widthAttributes = floatingWidthAttributes(width, props.style);
  return (
    <div
      {...props}
      className={cn(
        PopoverSurfaceVariants({ motion: 'baseUi', padding }),
        'flex flex-col overflow-hidden',
        'max-h-[min(24rem,var(--available-height))] max-w-(--available-width)',
        widthAttributes.className,
        'origin-(--transform-origin) duration-100',
        props.className,
      )}
      data-slot='floating-surface'
      style={widthAttributes.style}
    >
      <PageContext value={null}>
        <PageBlockEndGutterContext value={false}>
          <Section footer={footer} gap={SectionGap.Tight} header={header}>
            {children}
          </Section>
        </PageBlockEndGutterContext>
      </PageContext>
    </div>
  );
};
