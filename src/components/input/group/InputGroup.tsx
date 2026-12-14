import type { ComponentProps, FC } from 'react';

import { ControlSize } from '../../../appearance/enums';
import { cn } from '../../../lib';
import { InputGroup as RegistryInputGroup } from '../../../shadcn/input-group';
import { inputSurfaceClasses, InputSurfaceFocus } from '../../../style/input-surface';

import { InputGroupSizeContext } from './context';

export interface InputGroupProps extends ComponentProps<typeof RegistryInputGroup> {
  /**
   * Whether the group's outline takes the primary color on focus or the muted one a control inside
   * a popup takes.
   *
   * @default InputSurfaceFocus.Control
   */
  readonly focus?: InputSurfaceFocus.Control | InputSurfaceFocus.QuietControl;
  /**
   * The control size the group and the input inside it are drawn at.
   *
   * @default ControlSize.Md
   */
  readonly size?: `${ControlSize}`;
}

export const InputGroup: FC<InputGroupProps> = ({
  className,
  focus = InputSurfaceFocus.Control,
  size = ControlSize.Md,
  ...props
}) => (
  <InputGroupSizeContext value={size}>
    <RegistryInputGroup
      {...props}
      className={cn(inputSurfaceClasses({ focus, size }), className)}
    />
  </InputGroupSizeContext>
);
