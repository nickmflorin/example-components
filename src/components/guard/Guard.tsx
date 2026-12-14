import type { FC, ReactNode } from 'react';

export interface GuardProps {
  readonly children: ReactNode;
  /**
   * The content rendered in place of the children while `isVisible` is false.
   *
   * @default null
   */
  readonly fallback?: ReactNode;
  readonly isVisible: boolean;
}

export const Guard: FC<GuardProps> = ({ children, fallback = null, isVisible }) => (
  <>{isVisible ? children : fallback}</>
);
