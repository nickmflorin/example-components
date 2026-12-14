import type { FC, ReactElement, ReactNode } from 'react';
import { cloneElement } from 'react';

import type { FieldLabelProps } from './FieldLabel';

import { ControlSize } from '../../appearance/enums';
import { cn } from '../../lib/class-names';

import { FieldBody } from './FieldBody';
import { FieldRowParts } from './FieldRowParts';
import { FieldControlSide } from './types';

export interface FieldRowProps {
  readonly children?: ReactNode;
  /**
   * The side of the label the control sits on.
   *
   * @default 'left'
   */
  readonly controlSide?: `${FieldControlSide}` | undefined;
  readonly description?: ReactNode;
  readonly label: ReactElement<FieldLabelProps>;
  readonly message?: ReactNode;
  /**
   * The size of the field the row lays out, which its label aligns to.
   *
   * @default 'md'
   */
  readonly size?: `${ControlSize}` | undefined;
}

export const FieldRow: FC<FieldRowProps> = ({
  children,
  controlSide = FieldControlSide.Left,
  description,
  label,
  message,
  size = ControlSize.Md,
}) => (
  <FieldBody message={message}>
    <div
      className={cn(
        'field-control-scope grid items-start gap-3',
        'data-[control-side=left]:grid-cols-[auto_minmax(0,1fr)]',
        'data-[control-side=right]:grid-cols-[minmax(0,1fr)_auto]',
      )}
      data-control-side={controlSide}
      data-field-size={size}
      data-slot='field-row'
    >
      <FieldRowParts
        controlSide={controlSide}
        labelColumn={
          <div className='flex min-w-0 flex-col gap-1.5' data-slot='field-row-label'>
            {cloneElement(label, { className: cn('field-label-align', label.props.className) })}
            {description}
          </div>
        }
      >
        {children}
      </FieldRowParts>
    </div>
  </FieldBody>
);
