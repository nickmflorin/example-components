import type { FC } from 'react';

import type { ActionControlBehavior, ActionControlState } from './constants';
import type { ActionControlPillProps, ActionControlProps } from './types';

import { cn } from '../../../lib';
import { IconButton } from '../IconButton';

import { InertStateClasses } from './constants';
import { actionControlAttributes } from './util';

export const InertActionControl: FC<
  ActionControlPillProps &
    (
      | ActionControlProps<`${ActionControlBehavior.Indicator}`>
      | Extract<
          ActionControlProps<`${ActionControlBehavior.Navigation}`>,
          { readonly state: `${ActionControlState.Disabled}` }
        >
    )
> = ({ pill, ref, ...props }) => (
  <IconButton
    {...actionControlAttributes(props, {
      pill,
      stateClasses: cn('aria-disabled:pointer-events-auto', InertStateClasses[props.state]),
    })}
    aria-disabled
    ref={ref}
    type='button'
  />
);
