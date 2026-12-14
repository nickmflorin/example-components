import type { ComponentProps, FC, ReactNode } from 'react';

import { forceHiddenOverflow } from '../overflow';

export interface AppRootProps extends ComponentProps<'div'> {
  readonly children: ReactNode;
}

export const AppRoot: FC<AppRootProps> = ({ children, className, ...props }) => (
  <div
    {...props}
    className={forceHiddenOverflow(
      'flex h-dvh max-h-dvh min-h-dvh w-full max-w-full min-w-full flex-col',
      className,
    )}
  >
    {children}
  </div>
);
