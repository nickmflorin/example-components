import type { ComponentProps, FC, ReactElement, ReactNode } from 'react';

import { cn, nodeHasRenderableContent } from '../../lib';

export interface ViewSpinnerProps extends Omit<ComponentProps<'div'>, 'children'> {
  /**
   * The text a screen reader announces for the spinner, which may be any node.
   */
  readonly label?: ReactNode;
}

/**
 * Renders a spinning ring that marks a view as loading, announcing `label` to screen readers.
 *
 * A string `label` also becomes the status's `aria-label`, because an element with
 * `role='status'` takes its accessible name from its author and not from its content.
 */
export const ViewSpinner: FC<ViewSpinnerProps> = ({ className, label, ...props }): ReactElement => (
  <div
    aria-label={typeof label === 'string' ? label : undefined}
    {...props}
    className={cn(
      'size-8 shrink-0 rounded-full',
      'border-2 border-primary border-t-transparent animate-spin',
      className,
    )}
    role='status'
  >
    {nodeHasRenderableContent(label) ? <span className='sr-only'>{label}</span> : null}
  </div>
);
