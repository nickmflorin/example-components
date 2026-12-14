import type { ActionControlBehavior } from './constants';
import type {
  ActionControlBinaryIcon,
  ActionControlLook,
  ActionControlPill,
  ActionControlProps,
  ActionStateAttributes,
} from './types';
import type { IconComponentSource } from '../../../lib/icons';

import { IconSize, Shape } from '../../../appearance/enums';
import { cn } from '../../../lib';
import { sharedTooltipTriggerAttributes } from '../../floating/shared-tooltip-trigger-attributes';

import { ActionControlPillLabel } from './ActionControlPillLabel';
import {
  ActionControlBehaviors,
  ActionControlEmphases,
  ActionControlEmphasis,
  ActionControlState,
  ActionControlStates,
  InertStateClasses,
} from './constants';
import { PressableIcon } from './PressableIcon';

/**
 * Resolves the icon an action control shows in the given state.
 */
export const iconForState = (
  icon: ActionControlBinaryIcon,
  state: `${ActionControlState}`,
): IconComponentSource => ('active' in icon ? icon[ActionControlStates[state].pairedIcon] : icon);

/**
 * Resolves whether a control's behavior and state both allow it to be drawn as a pill.
 */
export const isPillCapable = (props: ActionControlProps): boolean =>
  ActionControlBehaviors[props.behavior].canBePill && ActionControlStates[props.state].canBePill;

const appliedEmphasis = (
  state: `${ActionControlState}`,
  emphasis: `${ActionControlEmphasis}` | undefined,
): `${ActionControlEmphasis}` | undefined =>
  ActionControlStates[state].canBeEmphasized ? emphasis : undefined;

const actionControlLook = (
  state: `${ActionControlState}`,
  emphasis: `${ActionControlEmphasis}` | undefined,
): ActionControlLook => {
  switch (emphasis) {
    case `${ActionControlEmphasis.Primary}`:
      return ActionControlEmphases[emphasis];
    case undefined:
      return ActionControlStates[state];
  }
};

interface ActionControlAttributesOptions {
  readonly pill: ActionControlPill | null;
  readonly stateClasses: string;
}

/**
 * Builds the attributes every action control's element shares, from its props, its pill and the
 * classes its state takes.
 *
 * While the pill is open, its label is the control's accessible name, because WCAG requires a
 * control's visible label to be part of its accessible name.
 */
export const actionControlAttributes = (
  props: ActionControlProps,
  { pill, stateClasses }: ActionControlAttributesOptions,
) => {
  const emphasis = appliedEmphasis(props.state, props.emphasis);
  const look = actionControlLook(props.state, emphasis);
  return {
    ...sharedTooltipTriggerAttributes(
      props.hasTooltip === false || pill?.isExpanded === true ? null : props.label,
    ),
    'aria-label': pill?.isExpanded === true ? pill.label : props.label,
    className: cn(
      'transition-none',
      'motion-safe:transition-[background-color,outline-color,color,transform]',
      'motion-safe:duration-(--duration-fast) motion-safe:ease-(--ease-standard)',
      stateClasses,
      props.className,
    ),
    color: look.color,
    'data-action-control': '',
    'data-action-emphasis': emphasis,
    'data-action-pill': pill === null ? undefined : '',
    'data-action-state': props.state,
    icon: iconForState(props.icon, props.state),
    iconSize: IconSize.Md,
    shape: Shape.Rounded,
    size: props.size,
    trailingLabel: pill === null ? undefined : <ActionControlPillLabel label={pill.label} />,
    variant: look.variant,
  };
};

export const actionStateAttributes = (
  props: ActionControlProps<`${ActionControlBehavior.Action}`>,
): ActionStateAttributes => {
  switch (props.state) {
    case `${ActionControlState.Active}`:
    case `${ActionControlState.Inactive}`:
      return {
        'aria-controls': props['aria-controls'],
        'aria-expanded': props['aria-expanded'],
        'aria-haspopup': props['aria-haspopup'],
        'aria-pressed':
          props['aria-pressed'] === undefined
            ? undefined
            : props.state === `${ActionControlState.Active}`,
        className: 'cursor-pointer aria-disabled:pointer-events-auto aria-disabled:opacity-100',
        'data-state': props['data-state'],
        form: props.form,
        icon:
          props.isLoading === true ? (
            iconForState(props.icon, props.state)
          ) : (
            <PressableIcon icon={props.icon} state={props.state} />
          ),
        id: props.id,
        isLoading: props.isLoading,
        isPressable: true,
        name: props.name,
        onClick: props.onClick,
        onKeyDown: props.onKeyDown,
        onPointerDown: props.onPointerDown,
        type: props.type ?? 'button',
        value: props.value,
      };
    case `${ActionControlState.Disabled}`:
      return {
        'aria-controls': props['aria-controls'],
        'aria-disabled': true,
        'aria-expanded': props['aria-expanded'],
        'aria-pressed': props['aria-pressed'],
        className: cn('aria-disabled:pointer-events-auto', InertStateClasses[props.state]),
        icon: iconForState(props.icon, props.state),
        isPressable: false,
        type: 'button',
      };
  }
};
