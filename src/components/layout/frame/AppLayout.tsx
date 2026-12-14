import type { ComponentProps, FC, ReactNode } from 'react';

import { nodeHasRenderableContent } from '../../../lib';
import { forceHiddenOverflow } from '../overflow';

import { Main } from './Main';

export interface AppLayoutProps extends ComponentProps<'div'> {
  readonly children: ReactNode;
  /**
   * The band below the `main` landmark that {@link Main} draws, and deliberately outside it.
   *
   * A `footer` descending from `main` maps to role `generic` rather than `contentinfo`, so content
   * a document is obliged to carry, such as a disclosure or a legal line, is unreachable by
   * landmark navigation when a page renders it inside its own content column. Placing the slot on
   * the frame makes that structural: a page contributes the footer and the frame decides where it
   * sits.
   */
  readonly footer?: ReactNode;
  readonly header?: ReactNode;
  /**
   * The application's rail, rendered once per document beside the `main` landmark that {@link Main}
   * draws, and deliberately outside it.
   *
   * Site navigation is not the dominant content of the document, so a landmark wrapped around both
   * regions would swallow the rail into the one it is meant to sit beside.
   */
  readonly sidebar?: ReactNode;
}

export const AppLayout: FC<AppLayoutProps> = ({
  children,
  className,
  footer,
  header,
  sidebar,
  ...props
}) => (
  <div
    {...props}
    className={forceHiddenOverflow(
      'flex h-full max-h-full min-h-full w-full max-w-full min-w-full flex-col',
      className,
    )}
  >
    {nodeHasRenderableContent(header) ? (
      <div
        className={forceHiddenOverflow('w-full max-w-full min-w-full shrink-0')}
        data-testid='app-layout-header'
      >
        {header}
      </div>
    ) : null}
    <Main data-testid='app-layout-body' sidebar={sidebar}>
      {children}
    </Main>
    {nodeHasRenderableContent(footer) ? (
      <div
        className={forceHiddenOverflow('w-full max-w-full min-w-full shrink-0')}
        data-testid='app-layout-footer'
      >
        {footer}
      </div>
    ) : null}
  </div>
);
