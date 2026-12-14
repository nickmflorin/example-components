import type { ComponentProps, FC, ReactElement, ReactNode } from 'react';

import { Slot, Slottable } from '@radix-ui/react-slot';

import type { ControlSize } from '../../appearance/enums';
import type { InputHeight, InputSurfaceOptions } from '../../style/input-surface';

import { cn, nodeHasRenderableContent } from '../../lib';
import { inputSurfaceClasses } from '../../style/input-surface';
import { ChevronIcon } from '../icons/ChevronIcon';

export type InputShellProps = Omit<ComponentProps<'div'>, 'children' | 'content'> &
  (
    | { readonly asChild: true; readonly children: ReactElement }
    | { readonly asChild?: false; readonly children?: never }
  ) & {
    readonly content: ReactNode;
    readonly focus?: InputSurfaceOptions['focus'];
    readonly hasChevron?: boolean;
    readonly height?: InputHeight;
    readonly isOpen?: boolean;
    readonly leading?: ReactNode;
    readonly size?: `${ControlSize}`;
  };

export const InputShell: FC<InputShellProps> = ({
  asChild,
  children,
  content,
  focus,
  hasChevron = true,
  height,
  isOpen,
  leading,
  size,
  ...props
}) => {
  const Root = asChild ? Slot : 'div';
  return (
    <Root
      {...props}
      className={cn(
        inputSurfaceClasses({ focus, height, size }),
        'flex min-w-0 items-center gap-2 px-3',
        props.className,
      )}
      data-slot='input-shell'
    >
      {nodeHasRenderableContent(leading) ? (
        <span className='flex shrink-0 items-center'>{leading}</span>
      ) : null}
      <Slottable>{children}</Slottable>
      <span className='flex min-w-0 flex-1 items-center text-start'>{content}</span>
      {hasChevron ? (
        <ChevronIcon className='size-4 shrink-0 text-muted-foreground' isOpen={isOpen} />
      ) : null}
    </Root>
  );
};
