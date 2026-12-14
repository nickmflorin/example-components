import type { ComponentProps, FC, ReactNode } from 'react';
import { use, useState } from 'react';

import { useComposedRefs } from 'radix-ui/internal';

import { useIsBlockOverflowing } from '../../../hooks/use-is-block-overflowing';
import { cn } from '../../../lib/class-names';
import { forceScrollOrClipOverflow } from '../overflow';
import { PageBlockEndGutterContext, usePageContext } from '../pages/context';
import { PageBlockEndGutterBleedClasses, PageGutters } from '../pages/gutter';
import { ScrollbarClearanceClasses } from '../pages/style';

import { markPanel } from './panel-marker';

export interface PanelProps extends ComponentProps<'div'> {
  readonly children: ReactNode;
  /**
   * Whether the panel reserves its scrollbar's space and its clearance at all times, rather than
   * taking the clearance only while its content overflows.
   *
   * A panel that is not the scroll container also clips its block overflow, because CSS reserves
   * a scrollbar gutter only on a box whose overflow is hidden, auto or scroll.
   *
   * @default false
   */
  readonly hasStableScrollbarGutter?: boolean;
  /**
   * Whether the panel scrolls its content or only clips its inline overflow.
   *
   * The prop is ignored inside a scrollable {@link Page}, because two scroll containers on one axis
   * give two scrollbars and a wheel event that scrolls the wrong one.
   *
   * @default true
   */
  readonly isScrollable?: boolean;
}

export const Panel: FC<PanelProps> = ({
  children,
  className,
  hasStableScrollbarGutter = false,
  isScrollable = true,
  ref,
  ...props
}) => {
  const page = usePageContext();
  const isBlockEndGutterOffered = use(PageBlockEndGutterContext);
  const isScrollContainer = page?.isScrollable === true ? false : isScrollable;
  const [element, setElement] = useState<HTMLDivElement | null>(null);
  const composedRef = useComposedRefs(ref, setElement);
  const isOverflowing = useIsBlockOverflowing(isScrollContainer ? element : null);
  const isPageScroller = isBlockEndGutterOffered && isScrollContainer;
  const isBlockEndGutterPassedOn = isBlockEndGutterOffered && !isScrollContainer;
  return (
    <PageBlockEndGutterContext value={isBlockEndGutterPassedOn}>
      <div
        {...props}
        className={forceScrollOrClipOverflow(
          isScrollContainer,
          'flex w-full max-w-full min-w-0 grow flex-col',
          'min-h-0',
          hasStableScrollbarGutter
            ? cn('[scrollbar-gutter:stable] pe-2', { 'overflow-y-hidden': !isScrollContainer })
            : cn({ [ScrollbarClearanceClasses]: isScrollContainer }),
          isPageScroller ? PageBlockEndGutterBleedClasses : undefined,
          isPageScroller ? PageGutters['block-end'] : undefined,
          className,
        )}
        data-overflowing={isOverflowing ? true : undefined}
        data-page-scroller={isPageScroller ? true : undefined}
        ref={composedRef}
      >
        {children}
      </div>
    </PageBlockEndGutterContext>
  );
};

markPanel(Panel);
