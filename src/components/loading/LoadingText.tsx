import type { ComponentProps, FC, ReactElement, ReactNode } from 'react';

import { Slot, Slottable } from '@radix-ui/react-slot';

import { nodeHasRenderableContent } from '../../lib';

const Dots: ReactElement = (
  <span aria-hidden='true' className='loading-text-dots'>
    <span className='loading-text-dot'>.</span>
    <span className='loading-text-dot'>.</span>
    <span className='loading-text-dot'>.</span>
  </span>
);

export type LoadingTextProps = Omit<ComponentProps<'span'>, 'children'> &
  (
    | { readonly asChild: true; readonly children: ReactElement }
    | { readonly asChild?: false; readonly children?: ReactNode }
  );

export const LoadingText: FC<LoadingTextProps> = ({ asChild, children, ...props }) => {
  if (asChild) {
    return (
      <Slot {...props}>
        <Slottable>{children}</Slottable>
        {Dots}
      </Slot>
    );
  }
  if (!nodeHasRenderableContent(children)) {
    return null;
  }
  return (
    <span {...props}>
      {children}
      {Dots}
    </span>
  );
};
