import type { ComponentProps, FC, ReactNode } from 'react';
import { useMemo } from 'react';

import { pruneObject } from '@example/lib/primitives';

import type { SectionGap } from '../sections/types';

import { logger } from '@/logger';

import { forceScrollOrHiddenOverflow } from '../overflow';
import { SectionGapVariableClasses } from '../sections/constants';
import { Section } from '../sections/Section';

import { PageBlockEndGutterContext, PageContext } from './context';
import { PageGutters } from './gutter';

export interface PageProps extends ComponentProps<'div'> {
  readonly children: ReactNode;
  /**
   * The spacing between the page's header and its content, or between its parts where it has no
   * header.
   *
   * Left unset, the page spaces its parts with a responsive gap of its own rather than a step of
   * the {@link SectionGap} scale.
   */
  readonly gap?: `${SectionGap}`;
  /**
   * The gutter this page and its parts hold their edges clear by, written as the `--page-gutter`
   * custom property on this element.
   *
   * Left unset the property is not written at all, so the value is inherited from wherever an
   * ancestor declared it and falls back to `1.5rem` where none did. Inheritance is the only way to
   * make the gutter responsive: an inline style cannot carry a breakpoint, so a surface whose
   * insets change with the viewport sets the property with classes on a box above the page, such as
   * `[--page-gutter:1rem] min-[860px]:[--page-gutter:3rem]`, rather than passing this prop.
   */
  readonly gutter?: string;
  /**
   * The header the page places above its content, which switches the page into the `Section`
   * composition.
   */
  readonly header?: ReactNode;
  /**
   * Whether the page scrolls as a whole. The page publishes it on context so a nested
   * {@link PageContent} yields its own scroll rather than nesting a second scroll container on the
   * same axis.
   *
   * @default false
   */
  readonly isScrollable?: boolean;
  /**
   * The cap on how wide the page grows, centring it in whatever space is left over.
   *
   * The cap sits on the page rather than on its parts, so it reaches whatever the page holds: a
   * header and a content region are `w-full` children of a capped column and are therefore capped
   * and aligned to each other by construction, and a page composed of neither is capped on the same
   * terms without the component having to inspect its children.
   *
   * Nothing inside a capped page can span the viewport, so a surface wanting a full-bleed region
   * caps its parts instead. A {@link PageContent} inside it draws its scrollbar at the capped
   * column's inline edge rather than near the viewport's, since a scrollbar belongs to the
   * scrollport rather than to the window.
   *
   * A cap that is not a positive whole number of pixels is rejected and the page renders uncapped.
   */
  readonly maxWidth?: `${number}px` | number;
}

/**
 * Defines the caps already reported, so a page re-rendering with one does not flood the console.
 *
 * Keyed by the value rather than by the component, since a rejected cap is a property of what was
 * passed and every page passing it has the same defect to fix. The set lives as long as the module
 * does, which on the server is the process rather than the request.
 */
const ReportedInvalidMaxWidths = new Set<NonNullable<PageProps['maxWidth']>>();

const sanitizeMaxWidth = (maxWidth: PageProps['maxWidth']): string | undefined => {
  if (maxWidth === undefined) {
    return undefined;
  }
  const pixels = typeof maxWidth === 'number' ? maxWidth : Number(maxWidth.slice(0, -2));
  if (!Number.isInteger(pixels) || pixels <= 0) {
    if (!ReportedInvalidMaxWidths.has(maxWidth)) {
      ReportedInvalidMaxWidths.add(maxWidth);
      logger.warn(`A page max width of '${maxWidth}' is not a positive whole number of pixels.`);
    }
    return undefined;
  }
  return `${pixels}px`;
};

export const Page: FC<PageProps> = ({
  children,
  className,
  gap,
  gutter,
  header,
  isScrollable = false,
  maxWidth,
  style,
  ...props
}) => {
  const context = useMemo(() => ({ isScrollable }), [isScrollable]);
  const cap = sanitizeMaxWidth(maxWidth);
  const rootProps = {
    ...props,
    className: forceScrollOrHiddenOverflow(
      isScrollable,
      'flex h-full max-h-full min-h-full w-full flex-col',
      gap === undefined
        ? 'gap-3 sm:gap-4'
        : `gap-(--section-gap) ${SectionGapVariableClasses[gap]}`,
      cap === undefined ? 'max-w-full min-w-full' : 'mx-auto min-w-0 max-w-(--page-max-width,none)',
      PageGutters.inline,
      PageGutters['block-start'],
      PageGutters['block-end'],
      className,
    ),
    'data-page': true,
    style: { ...style, ...pruneObject({ '--page-gutter': gutter, '--page-max-width': cap }) },
  };
  return (
    <PageContext value={context}>
      <PageBlockEndGutterContext value>
        {header === undefined ? (
          <div {...rootProps}>{children}</div>
        ) : (
          <Section {...rootProps} gap={gap} header={header}>
            {children}
          </Section>
        )}
      </PageBlockEndGutterContext>
    </PageContext>
  );
};
