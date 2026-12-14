import type { FC, ReactNode } from 'react';

import type { StripFitting, StripFrameAttacher } from './hooks';

export interface StripFrameProps {
  readonly attach: StripFrameAttacher;
  readonly children: ReactNode;
  readonly fitting: null | StripFitting;
}

export const StripFrame: FC<StripFrameProps> = ({ attach, children, fitting }) =>
  fitting === null ? (
    children
  ) : (
    <div
      className='@container/strip w-full min-w-0'
      data-strip-instance={fitting.instance}
      ref={attach}
    >
      <style>{fitting.styleSheet}</style>
      {children}
    </div>
  );
