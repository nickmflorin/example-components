import type { FC, ReactElement, ReactNode } from 'react';

import { FieldControlSide } from './types';

export interface FieldRowPartsProps {
  readonly children?: ReactNode;
  readonly controlSide: `${FieldControlSide}`;
  readonly labelColumn: ReactNode;
}

/**
 * Renders a field row's control and its label column in the order they appear on screen.
 *
 * Assistive technology reads a page in document order, so the document order follows the visual
 * order, as WCAG 1.3.2 (Meaningful Sequence) requires where the sequence carries meaning.
 */
export const FieldRowParts: FC<FieldRowPartsProps> = ({
  children,
  controlSide,
  labelColumn,
}): ReactElement => {
  switch (controlSide) {
    case `${FieldControlSide.Left}`:
      return (
        <>
          {children}
          {labelColumn}
        </>
      );
    case `${FieldControlSide.Right}`:
      return (
        <>
          {labelColumn}
          {children}
        </>
      );
  }
};
