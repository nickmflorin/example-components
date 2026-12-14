import type { FC, ReactElement } from 'react';

import type { ActionControlBehavior } from './constants';
import type { ActionControlPillProps, ActionControlProps } from './types';

import { ActionControlState } from './constants';
import { InertActionControl } from './InertActionControl';
import { NavigableActionControl } from './NavigableActionControl';

export const NavigationActionControl: FC<
  ActionControlPillProps & ActionControlProps<`${ActionControlBehavior.Navigation}`>
> = (props): ReactElement => {
  switch (props.state) {
    case `${ActionControlState.Disabled}`:
      return <InertActionControl {...props} />;
    case `${ActionControlState.Enabled}`:
      return <NavigableActionControl {...props} />;
  }
};
