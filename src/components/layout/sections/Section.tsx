import type { ComponentProps, FC, ReactNode } from 'react';
import { isValidElement, use } from 'react';

import { cn, nodeHasRenderableContent } from '../../../lib';
import { PageBlockEndGutterContext } from '../pages/context';
import { SectionScrollbarClearanceClasses } from '../pages/style';

import { SectionGapVariableClasses } from './constants';
import { Panel } from './Panel';
import { isPanelComponent } from './panel-marker';
import { SectionGap } from './types';

export interface SectionProps extends ComponentProps<'div'> {
  readonly children: ReactNode;
  /**
   * The content the section places under its body, outside the body's scroll.
   */
  readonly footer?: ReactNode;
  readonly gap?: `${SectionGap}`;
  readonly header?: ReactNode;
  /**
   * Whether the section's panel scrolls its content or only clips its inline overflow, which is
   * ignored when the children are already a {@link Panel} or a component marked with
   * {@link markPanel}.
   */
  readonly isScrollable?: boolean;
}

export const Section: FC<SectionProps> = ({
  children,
  footer,
  gap = SectionGap.Default,
  header,
  isScrollable,
  ...props
}) => {
  const isBlockEndGutterOffered = use(PageBlockEndGutterContext);
  return (
    <div
      {...props}
      className={cn(
        'flex min-h-0 min-w-0 grow flex-col gap-(--section-gap)',
        SectionScrollbarClearanceClasses,
        SectionGapVariableClasses[gap],
        props.className,
      )}
    >
      {header}
      <PageBlockEndGutterContext
        value={nodeHasRenderableContent(footer) ? false : isBlockEndGutterOffered}
      >
        {isValidElement(children) && isPanelComponent(children.type) ? (
          children
        ) : (
          <Panel data-testid='section-panel' isScrollable={isScrollable}>
            {children}
          </Panel>
        )}
      </PageBlockEndGutterContext>
      {footer}
    </div>
  );
};
