import type { FC, ReactNode } from 'react';

import { AnimatePresence } from 'motion/react';

import type { AnimatePresenceProps } from 'motion/react';

export interface ConditionallyAnimatePresenceProps extends AnimatePresenceProps {
  readonly children: ReactNode;
  readonly isAnimated?: boolean;
}

export const ConditionallyAnimatePresence: FC<ConditionallyAnimatePresenceProps> = ({
  children,
  isAnimated = true,
  ...props
}) => {
  if (isAnimated) {
    return <AnimatePresence {...props}>{children}</AnimatePresence>;
  }
  return <>{children}</>;
};
