import { useState } from 'react';

import type { ActionControlPill } from '../action-control/types';
import type { ActionControlGroupState } from '../context/action-control-group-context';

interface ActionControlPillOptions {
  readonly group: ActionControlGroupState | null;
  readonly isCapable: boolean;
  readonly label: string | undefined;
}

/**
 * Resolves the pill a control is drawn as inside an action control group, or null where it is none.
 *
 * Which controls are pills is decided when the group opens and held until it closes, so controls do
 * not appear, vanish or resize while the pointer is over the group.
 */
export const useActionControlPill = ({
  group,
  isCapable,
  label,
}: ActionControlPillOptions): ActionControlPill | null => {
  const [wasCapableAtOpen, setWasCapableAtOpen] = useState(isCapable && group?.isExpanded !== true);
  if (group?.isExpanded !== true && wasCapableAtOpen !== isCapable) {
    setWasCapableAtOpen(isCapable);
  }
  if (group === null || label === undefined || label.trim() === '') {
    return null;
  }
  const hasPill = group.isExpanded ? wasCapableAtOpen : isCapable;
  return hasPill ? { isExpanded: group.isExpanded, label } : null;
};
