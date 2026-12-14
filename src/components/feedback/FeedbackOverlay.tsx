import type { ComponentProps, FC, ReactElement } from 'react';

import { cn } from '../../lib';

export interface FeedbackOverlayProps extends Omit<ComponentProps<'div'>, 'children'> {
  readonly children: ReactElement;
}

export const FeedbackOverlay: FC<FeedbackOverlayProps> = ({ children, className, ...props }) => (
  <div
    {...props}
    className={cn(
      'pointer-events-none absolute inset-0 z-10 flex items-center justify-center',
      '*:pointer-events-auto',
      className,
    )}
    data-slot='feedback-overlay'
  >
    {children}
  </div>
);
