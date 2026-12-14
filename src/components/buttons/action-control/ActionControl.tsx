import type { ReactElement } from 'react';

import type { ActionControlProps } from './types';

import { useActionControlGroup } from '../context/action-control-group-context';
import { useActionControlPill } from '../hooks/use-action-control-pill';

import { ActionBehaviorControl } from './ActionBehaviorControl';
import { ActionControlBehavior } from './constants';
import { InertActionControl } from './InertActionControl';
import { NavigationActionControl } from './NavigationActionControl';
import { isPillCapable } from './util';

/**
 * Renders a circular icon control whose behavior picks its element and whose state picks its look.
 *
 * A disabled action, an indicator and a disabled navigation are marked `aria-disabled` rather than
 * natively `disabled`. A browser gives a natively disabled button no keyboard focus and no pointer
 * events, so the tooltip that carries the control's label would never open.
 */
export const ActionControl = (props: ActionControlProps): ReactElement => {
  const group = useActionControlGroup();
  const pill = useActionControlPill({
    group,
    isCapable: isPillCapable(props),
    label: props.pillLabel,
  });
  switch (props.behavior) {
    case `${ActionControlBehavior.Action}`:
      return <ActionBehaviorControl {...props} pill={pill} />;
    case `${ActionControlBehavior.Indicator}`:
      return <InertActionControl {...props} pill={pill} />;
    case `${ActionControlBehavior.Navigation}`:
      return <NavigationActionControl {...props} pill={pill} />;
  }
};
