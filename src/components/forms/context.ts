import { createContext } from 'react';

import type { ControlSize } from '../../appearance/enums';

/**
 * Defines the ids and the size a field shares with its parts.
 */
export interface FieldContextValue {
  readonly controlId: string;
  readonly descriptionId: string;
  readonly labelId: string;
  /**
   * The id of the message beneath the control, whichever of the helper text and the error it is.
   */
  readonly messageId: string;
  readonly size: `${ControlSize}`;
}

/**
 * Defines the validity and the description a field shares with its control.
 */
export interface FieldStateContextValue {
  /**
   * The value the control's `aria-describedby` takes, or `undefined` where nothing describes it.
   */
  readonly describedBy: string | undefined;
  readonly invalid: boolean;
}

/**
 * Defines the context that carries a {@link FieldContextValue}, `null` outside a field.
 */
export const FieldContext = createContext<FieldContextValue | null>(null);

/**
 * Defines the context that carries a {@link FieldStateContextValue}, `null` outside a field.
 */
export const FieldStateContext = createContext<FieldStateContextValue | null>(null);
