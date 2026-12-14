import type { FC } from 'react';

import type { ActionControlBehavior } from './constants';
import type { ActionControlPillProps, ActionControlProps } from './types';

import { IconButton } from '../IconButton';

import { actionControlAttributes, actionStateAttributes } from './util';

export const ActionBehaviorControl: FC<
  ActionControlPillProps & ActionControlProps<`${ActionControlBehavior.Action}`>
> = ({ pill, ref, ...props }) => {
  const { className, ...attributes } = actionStateAttributes(props);
  return (
    <IconButton
      {...actionControlAttributes(props, { pill, stateClasses: className })}
      {...attributes}
      aria-describedby={props['aria-describedby']}
      ref={ref}
    />
  );
};
