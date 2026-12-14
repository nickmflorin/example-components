import type { FC, HTMLAttributes } from 'react';

import { m, useReducedMotion } from 'motion/react';

import type { TargetAndTransition, Transition } from 'motion/react';

import { mergeAxes } from '../../appearance/precedence';
import { ConditionallyAnimatePresence } from '../animation/ConditionallyAnimatePresence';
import { MotionProvider } from '../animation/MotionProvider';

import { CardContentDensity } from './constants';
import { useCard } from './hooks/use-card';

const ContentSpring = {
  bounce: 0,
  type: 'spring',
  visualDuration: 0.22,
} as const satisfies Transition;

const InstantTransition = { duration: 0 } as const satisfies Transition;

const ClosedContentStyle = { height: 0, opacity: 0 } as const satisfies TargetAndTransition;

const OpenContentStyle = { height: 'auto', opacity: 1 } as const satisfies TargetAndTransition;

const DensityClasses = {
  [CardContentDensity.Regular]: 'px-(--card-padding-x) pb-(--card-padding-y)',
  [CardContentDensity.Relaxed]: 'px-(--card-padding-x) pt-2 pb-(--card-padding-y)',
} as const satisfies Record<CardContentDensity, string>;

const CardContentBody: FC<Omit<CardContentProps, 'shouldKeepMounted'>> = ({
  children,
  className,
  'data-testid': testId,
  density,
  ...props
}) => (
  <div
    {...props}
    className={mergeAxes('CardContent', className, {
      density: { fallback: CardContentDensity.Regular, record: DensityClasses, value: density },
    })}
    data-slot='card-content'
    data-testid={testId}
  >
    {children}
  </div>
);

export interface CardContentProps extends HTMLAttributes<HTMLElement> {
  readonly 'data-testid'?: string;
  readonly density?: `${CardContentDensity}`;
  readonly shouldKeepMounted?: boolean;
}

/**
 * Renders the body of a card, which animates open and closed when the card collapses.
 *
 * It reads the reduced-motion preference itself because Motion's `reducedMotion="user"` turns off
 * only transform and layout animations, and leaves a height animation running.
 */
export const CardContent: FC<CardContentProps> = ({
  children,
  className,
  'data-testid': testId,
  shouldKeepMounted = false,
  ...props
}) => {
  const card = useCard({ strict: false });
  const prefersReducedMotion = useReducedMotion();
  if (!card?.isCollapsible) {
    return (
      <CardContentBody {...props} className={className} data-testid={testId}>
        {children}
      </CardContentBody>
    );
  }
  return (
    <MotionProvider>
      <ConditionallyAnimatePresence initial={false} isAnimated={!shouldKeepMounted}>
        {shouldKeepMounted || card.isOpen ? (
          <m.div
            animate={card.isOpen ? OpenContentStyle : ClosedContentStyle}
            className='overflow-hidden'
            data-testid={testId}
            exit={ClosedContentStyle}
            id={card.contentId}
            inert={!card.isOpen}
            initial={shouldKeepMounted ? false : ClosedContentStyle}
            key='card-content'
            transition={prefersReducedMotion === true ? InstantTransition : ContentSpring}
          >
            <CardContentBody {...props} className={className}>
              {children}
            </CardContentBody>
          </m.div>
        ) : null}
      </ConditionallyAnimatePresence>
    </MotionProvider>
  );
};
