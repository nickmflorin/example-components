import type { ComponentProps, Ref } from 'react';

import type { Subset } from '@example/lib/types';

import type { IconComponentSource, IconSource } from '../../../lib/icons';
import type { IconButtonProps } from '../IconButton';
import type {
  ActionControlBehavior,
  ActionControlBehaviors,
  ActionControlEmphases,
  ActionControlEmphasis,
  ActionControlState,
  ActionControlStates,
} from './constants';
import type { LinkBaseProps } from '../types/links';

/**
 * Defines the two states an icon pair holds an icon for.
 */
export type ActionControlBinaryState = Subset<
  ActionControlState,
  ActionControlState.Active | ActionControlState.Inactive
>;

/**
 * Resolves the states {@link ActionControlBehaviors} admits for a behavior.
 */
type ActionControlBehaviorStates<T extends ActionControlBehavior = ActionControlBehavior> =
  (typeof ActionControlBehaviors)[T]['states'];

/**
 * Resolves the string value of each state a behavior admits.
 */
export type ActionControlBehaviorState<T extends ActionControlBehavior = ActionControlBehavior> =
  `${ActionControlBehaviorStates<T>[number]}`;

/**
 * Defines the color and the variant a control is drawn in, whether they come from its emphasis or
 * from its state.
 */
export type ActionControlLook = Pick<
  | (typeof ActionControlEmphases)[ActionControlEmphasis]
  | (typeof ActionControlStates)[ActionControlState],
  'color' | 'variant'
>;

export interface ActionStateAttributes
  extends
    ActionControlTriggerProps,
    Readonly<
      Pick<
        ComponentProps<'button'>,
        'aria-disabled' | 'aria-pressed' | 'form' | 'name' | 'onClick' | 'type' | 'value'
      >
    > {
  readonly className: string;
  readonly icon: IconSource;
  readonly isLoading?: ActionControlButtonProps['isLoading'];
  readonly isPressable: boolean;
}

type ActionControlIconPair = {
  readonly [S in ActionControlBinaryState as `${S}`]: IconComponentSource;
};

export type ActionControlBinaryIcon = ActionControlIconPair | IconComponentSource;

export type ActionControlActionIcon =
  | (ActionControlIconPair & { readonly activeHover?: IconComponentSource })
  | IconComponentSource;

export type ActionControlButtonProps = ActionControlTriggerProps &
  Readonly<
    Pick<
      ComponentProps<'button'>,
      'aria-describedby' | 'aria-pressed' | 'form' | 'name' | 'onClick' | 'type' | 'value'
    >
  > & { readonly isLoading?: boolean };

export type ActionControlTriggerProps = Readonly<
  Pick<
    ComponentProps<'button'>,
    'aria-controls' | 'aria-expanded' | 'aria-haspopup' | 'id' | 'onKeyDown' | 'onPointerDown'
  >
> & { readonly 'data-state'?: string };

type ActionControlLinkProps = Readonly<
  Pick<LinkBaseProps, 'isLocalized' | 'shouldPreserveScroll' | 'to'>
>;

type Absent<T> = { readonly [K in keyof T]?: never };

type ActionControlLinkHandlers = Readonly<Pick<LinkBaseProps, 'onFocus' | 'onPointerEnter'>>;

interface ActionControlStateHandlers {
  readonly [ActionControlState.Active]: Absent<ActionControlLinkHandlers>;
  readonly [ActionControlState.Disabled]: Absent<ActionControlLinkHandlers>;
  readonly [ActionControlState.Enabled]: ActionControlLinkHandlers;
  readonly [ActionControlState.Inactive]: Absent<ActionControlLinkHandlers>;
}

type ActionControlStateHandler = {
  readonly [S in ActionControlState as `${S}`]: ActionControlStateHandlers[S];
};

interface ActionControlElementProps {
  readonly [ActionControlBehavior.Action]: Absent<ActionControlLinkProps> &
    ActionControlButtonProps & {
      readonly icon: ActionControlActionIcon;
      readonly pillLabel?: string;
    };
  readonly [ActionControlBehavior.Indicator]: Absent<ActionControlButtonProps> &
    Absent<ActionControlLinkProps> & {
      readonly icon: ActionControlBinaryIcon;
      readonly pillLabel?: never;
    };
  readonly [ActionControlBehavior.Navigation]: Absent<ActionControlButtonProps> &
    ActionControlLinkProps & {
      readonly icon: IconComponentSource;
      readonly pillLabel?: string;
    };
}

interface ActionControlCommonProps {
  readonly className?: string;
  readonly emphasis?: `${ActionControlEmphasis}`;
  /**
   * Whether the control shows its label in a tooltip; without one the label still names the
   * control.
   *
   * @default true
   */
  readonly hasTooltip?: boolean;
  readonly label: string;
  readonly size?: IconButtonProps['size'];
}

interface ActionControlStateElements {
  readonly [ActionControlState.Active]: HTMLButtonElement;
  readonly [ActionControlState.Disabled]: HTMLButtonElement;
  readonly [ActionControlState.Enabled]: HTMLAnchorElement;
  readonly [ActionControlState.Inactive]: HTMLButtonElement;
}

type ActionControlStateElement = {
  readonly [S in ActionControlState as `${S}`]: ActionControlStateElements[S];
};

type ActionControlPropsByBehavior = {
  readonly [B in ActionControlBehavior as `${B}`]: {
    readonly [S in ActionControlBehaviorState<B>]: ActionControlCommonProps &
      ActionControlElementProps[B] &
      ActionControlStateHandler[S] & {
        readonly behavior: `${B}`;
        readonly ref?: Ref<ActionControlStateElement[S]>;
        readonly state: S;
      };
  }[ActionControlBehaviorState<B>];
};

export type ActionControlProps<B extends `${ActionControlBehavior}` = `${ActionControlBehavior}`> =
  ActionControlPropsByBehavior[B];

/**
 * Defines the label and the expansion state of a control that is drawn as a pill.
 */
export interface ActionControlPill {
  readonly isExpanded: boolean;
  readonly label: string;
}

export interface ActionControlPillProps {
  readonly pill: ActionControlPill | null;
}
