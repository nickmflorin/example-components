import type { ActionControlBinaryState } from './types';
import type { BoxedColorVariant } from '../../../appearance/types';

import { Color, ColorVariant } from '../../../appearance/enums';

/**
 * Defines the element and the interaction an {@link ActionControl} takes.
 */
export enum ActionControlBehavior {
  Action = 'action',
  Indicator = 'indicator',
  Navigation = 'navigation',
}

/**
 * Defines a look an {@link ActionControl} is drawn in whatever its {@link ActionControlState},
 * where that state admits one.
 */
export enum ActionControlEmphasis {
  Primary = 'primary',
}

/**
 * Defines the static look an {@link ActionControl} wears.
 */
export enum ActionControlState {
  Active = 'active',
  Disabled = 'disabled',
  Enabled = 'enabled',
  Inactive = 'inactive',
}

/**
 * Defines the states each {@link ActionControlBehavior} admits, and whether a control of that
 * behavior can be drawn as an {@link ActionControlPill}.
 */
export const ActionControlBehaviors = {
  [ActionControlBehavior.Action]: {
    canBePill: true,
    states: [ActionControlState.Active, ActionControlState.Inactive, ActionControlState.Disabled],
  },
  [ActionControlBehavior.Indicator]: {
    canBePill: false,
    states: [ActionControlState.Active, ActionControlState.Inactive],
  },
  [ActionControlBehavior.Navigation]: {
    canBePill: true,
    states: [ActionControlState.Enabled, ActionControlState.Disabled],
  },
} as const satisfies Record<
  ActionControlBehavior,
  { readonly canBePill: boolean; readonly states: readonly ActionControlState[] }
>;

/**
 * Defines how each {@link ActionControlState} draws a control.
 *
 * The active state draws a solid dull-gold fill with a dark icon, by design decision: it is the
 * look that reads as on.
 *
 * The design handoff gives the active state alone a separate glyph on hover.
 */
export const ActionControlStates = {
  [ActionControlState.Active]: {
    canBeEmphasized: true,
    canBePill: true,
    color: Color.PrimaryDull,
    hasHoverIcon: true,
    pairedIcon: ActionControlState.Active,
    variant: ColorVariant.Solid,
  },
  [ActionControlState.Disabled]: {
    canBeEmphasized: false,
    canBePill: false,
    color: Color.Muted,
    hasHoverIcon: false,
    pairedIcon: ActionControlState.Inactive,
    variant: ColorVariant.Ghost,
  },
  [ActionControlState.Enabled]: {
    canBeEmphasized: true,
    canBePill: true,
    color: Color.Muted,
    hasHoverIcon: false,
    pairedIcon: ActionControlState.Inactive,
    variant: ColorVariant.Outlined,
  },
  [ActionControlState.Inactive]: {
    canBeEmphasized: true,
    canBePill: true,
    color: Color.Muted,
    hasHoverIcon: false,
    pairedIcon: ActionControlState.Inactive,
    variant: ColorVariant.Outlined,
  },
} as const satisfies Record<
  ActionControlState,
  {
    readonly canBeEmphasized: boolean;
    readonly canBePill: boolean;
    readonly color: Color;
    readonly hasHoverIcon: boolean;
    readonly pairedIcon: ActionControlBinaryState;
    readonly variant: BoxedColorVariant;
  }
>;

/**
 * Defines the color and the variant each {@link ActionControlEmphasis} draws a control in.
 */
export const ActionControlEmphases = {
  [ActionControlEmphasis.Primary]: {
    color: Color.PrimaryDull,
    variant: ColorVariant.Solid,
  },
} as const satisfies Record<
  ActionControlEmphasis,
  { readonly color: Color; readonly variant: BoxedColorVariant }
>;

export const InertStateClasses = {
  [ActionControlState.Active]: 'cursor-default aria-disabled:opacity-100',
  [ActionControlState.Disabled]: 'cursor-not-allowed aria-disabled:opacity-35',
  [ActionControlState.Inactive]: 'cursor-default aria-disabled:opacity-100',
} as const satisfies Record<
  Exclude<`${ActionControlState}`, `${ActionControlState.Enabled}`>,
  string
>;
