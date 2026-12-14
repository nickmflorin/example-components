import type { ComponentProps, FC, ReactElement } from 'react';

import { Slot, Slottable } from '@radix-ui/react-slot';

import { markPhrasingContent } from '../../lib';

export type TextSpanProps = Omit<ComponentProps<'span'>, 'children'> &
  (
    | { readonly asChild: true; readonly children: ReactElement }
    | { readonly asChild?: false; readonly children?: never }
  ) & {
    readonly text: string;
  };

export const TextSpan: FC<TextSpanProps> = ({ asChild, children, text, ...props }) =>
  asChild ? (
    <Slot {...props}>
      <Slottable>{children}</Slottable>
      {text}
    </Slot>
  ) : (
    <span {...props}>{text}</span>
  );

markPhrasingContent(TextSpan);
