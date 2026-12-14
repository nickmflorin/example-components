import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib';

export interface GlassPanelProps extends ComponentProps<'div'> {
  /**
   * Whether the contents scroll inside the panel, fading out as they reach its lower edge.
   *
   * Set it to false for contents that bring a scrolling region of their own, because two scrollers
   * on one axis give the reader a wheel that moves whichever the pointer happens to be over.
   *
   * @default true
   */
  readonly isScrollable?: boolean;
}

/**
 * Renders a panel of the design system's frosted glass.
 *
 * Four constraints are easy to undo by tidying:
 *
 * 1. The glass is drawn beside the scrolling region rather than around it. A scrollbar belongs to
 *    the element that scrolls and is clipped with it, so a region inside a rounded pane that hides
 *    its overflow has its thumb cut at the corners.
 * 2. The shape is stated in pixels because the radius scale is set against this application's cards
 *    rather than against this panel. Only the glass layer filters its backdrop, because a second
 *    filter would blur the first.
 * 3. The padding sits inside the scrolling region rather than on the pane. Vertically, it is part
 *    of what scrolls, so the text clips at the edge of the pane and the fade reaches the glass.
 *    Padding held on the pane would inset the region, so the fade would end short of the edge.
 *    Horizontally, it keeps the region as wide as the pane, so the scrollbar runs along the pane's
 *    own edge.
 * 4. `className` reaches the outer pane, so the type and the material are defaults a caller
 *    overrides there. The padding is read from `--glass-padding-x` and `--glass-padding-y`, set on
 *    the outer pane, because the elements that carry it are the inner ones a caller cannot reach.
 *
 * The panel needs something behind it, because the material is almost entirely backdrop and over a
 * flat fill it collapses to a faint grey box.
 */
export const GlassPanel: FC<GlassPanelProps> = ({
  children,
  className,
  isScrollable = true,
  ...props
}) => (
  <div
    {...props}
    className={cn(
      'relative flex min-h-0 rounded-[12px]',
      '[--glass-padding-x:--spacing(3.5)] [--glass-padding-y:--spacing(3)]',
      'text-foreground font-sans text-sm leading-[1.65]',
      'shadow-[0_30px_60px_-24px_rgba(0,0,0,0.8)]',
      className,
    )}
    data-discover='glass-panel'
    data-slot='glass-panel'
  >
    <div
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-0 rounded-[inherit]',
        'bg-surface-raised/35',
        'backdrop-blur-[8px]',
      )}
    />
    <div
      className={cn(
        'relative flex min-h-0 min-w-0 flex-1 flex-col',
        'px-(--glass-padding-x) py-(--glass-padding-y)',
        {
          'glass-panel-fade scrollbar-thin overflow-y-auto [--scrollbar-track-inset:2px]':
            isScrollable,
        },
      )}
    >
      {children}
    </div>
  </div>
);
