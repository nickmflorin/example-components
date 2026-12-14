import type { ComponentProps, FC, ReactElement, ReactNode } from 'react';
import { cloneElement, isValidElement, useId, useMemo } from 'react';

import type { FieldContextValue } from './context';
import type { FieldContainerProps } from './FieldContainer';
import type { FieldDescriptionProps } from './FieldDescription';
import type { FieldLabelProps } from './FieldLabel';
import type { FieldRowProps } from './FieldRow';
import type { ControllerFieldState, FieldError as HookFormFieldError } from 'react-hook-form';

import { ControlSize } from '../../appearance/enums';
import { cn } from '../../lib/class-names';
import { nodeHasRenderableContent } from '../../lib/react';

import { FieldContext, FieldStateContext } from './context';
import { FieldContainer } from './FieldContainer';
import { FieldDescription } from './FieldDescription';
import { FieldError } from './FieldError';
import { FieldHelperText } from './FieldHelperText';
import { FieldLabel } from './FieldLabel';
import { FieldRow } from './FieldRow';
import { FieldStack } from './FieldStack';
import { FieldOrientation } from './types';

const FieldLayouts: Record<`${FieldOrientation}`, FC<FieldRowProps>> = {
  [FieldOrientation.Horizontal]: FieldRow,
  [FieldOrientation.Vertical]: FieldStack,
};

/**
 * Defines the forms in which a field's error can be supplied.
 */
export type FieldErrorValue = boolean | HookFormFieldError | null | string | undefined;

type FieldStateProps =
  | { readonly error?: FieldErrorValue; readonly fieldState?: never }
  | { readonly error?: never; readonly fieldState: ControllerFieldState };

type FieldOrientationProps =
  | {
      /**
       * The side of the label the control sits on.
       *
       * @default 'left'
       */
      readonly controlSide?: FieldRowProps['controlSide'];
      readonly isLabelHidden?: never;
      /**
       * The content beside the label, such as a hint button.
       *
       * The accessory stays outside the `<label>` element, where it would join the control's
       * accessible name.
       */
      readonly labelAccessory?: ReactNode;
      readonly orientation: `${FieldOrientation.Horizontal}`;
    }
  | {
      readonly controlSide?: never;
      /**
       * Whether the label is left to screen readers alone, hidden from sight.
       *
       * @default false
       */
      readonly isLabelHidden?: boolean;
      readonly labelAccessory?: never;
      /**
       * The direction the field lays its label and its control out in.
       *
       * @default 'vertical'
       */
      readonly orientation?: `${FieldOrientation.Vertical}`;
    }
  | {
      readonly controlSide?: never;
      readonly isLabelHidden?: false;
      /**
       * The content beside the label, such as a hint button.
       *
       * The accessory stays outside the `<label>` element, where it would join the control's
       * accessible name.
       */
      readonly labelAccessory?: ReactNode;
      readonly orientation?: `${FieldOrientation.Vertical}`;
    };

interface FieldBaseProps extends Omit<
  FieldContainerProps,
  'children' | 'isInvalid' | 'orientation'
> {
  readonly children: ReactNode;
  /**
   * The text that describes the field, shown beneath its label.
   */
  readonly description?: ReactNode;
  /**
   * The text beneath the control, which an error with a message replaces in the same position.
   */
  readonly helperText?: ReactNode;
  readonly label: ReactNode;
  /**
   * The size of the field's control.
   *
   * @default 'md'
   */
  readonly size?: `${ControlSize}`;
}

export type FieldProps = FieldBaseProps & FieldOrientationProps & FieldStateProps;

interface ResolvedFieldMessageProps {
  readonly helperText?: ReactNode;
  readonly id: string;
  readonly message: ReactNode;
}

const resolveFieldMessage = (
  fieldState: ControllerFieldState | undefined,
  error: FieldErrorValue,
) => {
  const fieldError = fieldState?.error ?? error;
  const message =
    typeof fieldError === 'object' && fieldError !== null ? fieldError.message : fieldError;
  return {
    invalid:
      fieldState?.invalid ??
      (typeof fieldError === 'string' ? nodeHasRenderableContent(message) : Boolean(fieldError)),
    message,
  };
};

const ResolvedFieldMessage: FC<ResolvedFieldMessageProps> = ({ helperText, id, message }) => {
  if (nodeHasRenderableContent(message)) {
    return <FieldError id={id}>{message}</FieldError>;
  }
  return <FieldHelperText id={id}>{helperText}</FieldHelperText>;
};

interface FieldLabelSlotProps extends Pick<ComponentProps<'div'>, 'className'> {
  readonly accessory: ReactNode;
  readonly children: ReactElement<FieldLabelProps>;
}

const FieldLabelSlot: FC<FieldLabelSlotProps> = ({ accessory, children, className }) => {
  const labelProps = { className: cn(className, children.props.className) };
  if (!nodeHasRenderableContent(accessory)) {
    return cloneElement(children, labelProps);
  }
  return (
    <div className='flex items-start gap-1'>
      {cloneElement(children, labelProps)}
      {accessory}
    </div>
  );
};

export const Field: FC<FieldProps> = ({
  children,
  controlSide,
  description,
  error,
  fieldState,
  helperText,
  isLabelHidden = false,
  label,
  labelAccessory,
  orientation = FieldOrientation.Vertical,
  size = ControlSize.Md,
  ...props
}) => {
  const id = useId();
  const field = useMemo<FieldContextValue>(
    () => ({
      controlId: `${id}-control`,
      descriptionId: `${id}-description`,
      labelId: `${id}-label`,
      messageId: `${id}-message`,
      size,
    }),
    [id, size],
  );
  const { invalid, message } = resolveFieldMessage(fieldState, error);
  const hasDescription = nodeHasRenderableContent(description);
  const describedBy =
    [
      hasDescription && field.descriptionId,
      (nodeHasRenderableContent(message) || nodeHasRenderableContent(helperText)) &&
        field.messageId,
    ]
      .filter(Boolean)
      .join(' ') || undefined;

  const state = useMemo(() => ({ describedBy, invalid }), [describedBy, invalid]);
  const Layout = FieldLayouts[orientation];
  return (
    <FieldContext value={field}>
      <FieldStateContext value={state}>
        <FieldContainer role={undefined} {...props} isInvalid={invalid} orientation={orientation}>
          <Layout
            controlSide={controlSide}
            description={
              isValidElement<FieldDescriptionProps>(description) &&
              description.type === FieldDescription ? (
                cloneElement(description, { id: field.descriptionId })
              ) : hasDescription ? (
                <FieldDescription id={field.descriptionId}>{description}</FieldDescription>
              ) : null
            }
            label={
              <FieldLabelSlot accessory={labelAccessory}>
                {isValidElement<FieldLabelProps>(label) && label.type === FieldLabel ? (
                  cloneElement(label, {
                    className: cn({ 'sr-only': isLabelHidden }, label.props.className),
                    htmlFor: field.controlId,
                    id: field.labelId,
                  })
                ) : (
                  <FieldLabel
                    className={isLabelHidden ? 'sr-only' : undefined}
                    htmlFor={field.controlId}
                    id={field.labelId}
                  >
                    {label}
                  </FieldLabel>
                )}
              </FieldLabelSlot>
            }
            message={
              <ResolvedFieldMessage
                helperText={helperText}
                id={field.messageId}
                message={message}
              />
            }
            size={size}
          >
            {children}
          </Layout>
        </FieldContainer>
      </FieldStateContext>
    </FieldContext>
  );
};
