import type { FC, ReactElement } from 'react';

import type { ActionControlBehavior } from './constants';
import type { ActionControlActionIcon, ActionControlBehaviorState } from './types';

import { Icon } from '../../icons/Icon';

import { ActionControlStates } from './constants';
import { iconForState } from './util';

interface PressableIconProps {
  readonly className?: string;
  readonly icon: ActionControlActionIcon;
  readonly state: ActionControlBehaviorState<ActionControlBehavior.Action>;
}

export const PressableIcon: FC<PressableIconProps> = ({ className, icon, state }): ReactElement =>
  ActionControlStates[state].hasHoverIcon && 'active' in icon && icon.activeHover !== undefined ? (
    <>
      <Icon
        aria-hidden
        className={className}
        data-action-icon='rest'
        icon={iconForState(icon, state)}
      />
      <Icon aria-hidden className={className} data-action-icon='hover' icon={icon.activeHover} />
    </>
  ) : (
    <Icon aria-hidden className={className} icon={iconForState(icon, state)} />
  );
