import type { ReactElement, ReactNode } from 'react';
import { use } from 'react';

import { LazyMotion } from 'motion/react';

import type { FeatureBundle } from 'motion/react';

import { MotionContext } from './motion-context';

const loadDomAnimationFeatures = () =>
  import('./dom-animation-features').then((features): FeatureBundle => features.domAnimation);

export interface MotionProviderProps {
  readonly children: ReactNode;
}

export const MotionProvider = ({ children }: MotionProviderProps): ReactElement => {
  const isNested = use(MotionContext);
  if (isNested) {
    return <>{children}</>;
  }
  return (
    <MotionContext value>
      <LazyMotion features={loadDomAnimationFeatures}>{children}</LazyMotion>
    </MotionContext>
  );
};
