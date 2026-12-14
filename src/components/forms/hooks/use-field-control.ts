import type { AriaAttributes } from 'react';
import { useContext } from 'react';

import type { ControlSize } from '../../../appearance/enums';

import { FieldContext, FieldStateContext } from '../context';

/**
 * Defines the props {@link useFieldControl} fills in from the field around a control.
 */
export interface FieldControlProps {
  readonly 'aria-describedby'?: string;
  readonly 'aria-invalid'?: AriaAttributes['aria-invalid'];
  readonly 'aria-labelledby'?: string;
  readonly id?: string;
  readonly size?: `${ControlSize}`;
}

/**
 * Derives a control's props from the field around it, adding the field's ids, size and validity to
 * the control's own and the size it resolves as `data-control-size`, and leaves the props as they
 * are outside a field.
 *
 * The control is named through `aria-labelledby` as well as by its id, because a `<label for>`
 * names only a labelable element such as an `input`, so a control built from a generic element
 * would otherwise have no accessible name.
 */
export const useFieldControl = <Props extends FieldControlProps>(
  props: Props,
): Props & {
  readonly 'data-control-size'?: `${ControlSize}`;
  readonly size?: `${ControlSize}`;
} => {
  /* eslint-disable-next-line @eslint-react/no-use-context -- React 18 exports no `use`, and the
     sign-in theme compiles this module under React 18; remove once the theme moves to React 19. */
  const field = useContext(FieldContext);
  /* eslint-disable-next-line @eslint-react/no-use-context -- React 18 exports no `use`, and the
     sign-in theme compiles this module under React 18; remove once the theme moves to React 19. */
  const state = useContext(FieldStateContext);
  if (field === null || state === null) {
    return props;
  }
  const size = props.size ?? field.size;
  return {
    ...props,
    'aria-describedby':
      [props['aria-describedby'], state.describedBy].filter(Boolean).join(' ') || undefined,
    'aria-invalid': state.invalid || props['aria-invalid'],
    'aria-labelledby': props['aria-labelledby'] ?? field.labelId,
    'data-control-size': size,
    id: props.id ?? field.controlId,
    size,
  };
};
