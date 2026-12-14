import type { FC } from 'react';

import type { ActionControlBehavior, ActionControlState } from './constants';
import type { ActionControlPillProps, ActionControlProps } from './types';

import { IconButton } from '../IconButton';
import { Link } from '../Link';

import { actionControlAttributes } from './util';

/**
 * Renders an enabled navigation control as a link drawn in the icon button's look.
 */
export const NavigableActionControl: FC<
  ActionControlPillProps &
    Extract<
      ActionControlProps<`${ActionControlBehavior.Navigation}`>,
      { readonly state: `${ActionControlState.Enabled}` }
    >
> = ({ pill, ref, ...props }) => (
  <IconButton {...actionControlAttributes(props, { pill, stateClasses: 'cursor-pointer' })} asChild>
    <Link
      aria-label={pill?.isExpanded === true ? pill.label : props.label}
      isLocalized={props.isLocalized}
      onFocus={props.onFocus}
      onPointerEnter={props.onPointerEnter}
      ref={ref}
      shouldPreserveScroll={props.shouldPreserveScroll}
      to={props.to}
    />
  </IconButton>
);
