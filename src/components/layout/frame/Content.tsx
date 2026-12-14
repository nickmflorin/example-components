import type { ComponentProps, FC, ReactElement, ReactNode } from 'react';

import { forceHiddenOverflow } from '../overflow';

const ContentRegionClasses = 'flex h-full max-h-full min-h-full min-w-0 grow flex-col';

export type ContentProps =
  | (ComponentProps<'div'> & { readonly children: ReactNode; readonly component?: 'div' })
  | (ComponentProps<'main'> & { readonly children: ReactNode; readonly component: 'main' });

export const Content: FC<ContentProps> = (props): ReactElement => {
  switch (props.component) {
    case 'div':
    case undefined: {
      const { children, component: _component, ...rest } = props;
      return (
        <div {...rest} className={forceHiddenOverflow(ContentRegionClasses, props.className)}>
          {children}
        </div>
      );
    }
    case 'main': {
      const { children, component: _component, ...rest } = props;
      return (
        <main {...rest} className={forceHiddenOverflow(ContentRegionClasses, props.className)}>
          {children}
        </main>
      );
    }
  }
};
