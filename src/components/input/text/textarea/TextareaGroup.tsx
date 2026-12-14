import type { FC } from 'react';

import type { TextareaProps } from './Textarea';

import { cn } from '../../../../lib';
import { InputGroup } from '../../group/InputGroup';
import { InputGroupAddon } from '../../group/InputGroupAddon';
import { InputGroupTextarea } from '../../group/InputGroupTextarea';
import { TextStyle } from '../../types';

export interface TextareaGroupProps extends Omit<TextareaProps, 'rows'> {
  /**
   * The most lines the field shows before its contents scroll.
   */
  readonly maxRows: number;
  readonly minRows: number;
  /**
   * The type the field's text is set in: a conversation message's, or the input's own.
   *
   * @default 'default'
   */
  readonly textStyle?: `${TextStyle}`;
}

const TextStyleClasses = {
  [TextStyle.Conversation]: 'conversation-text pointer-coarse:text-base',
  [TextStyle.Default]: '',
} as const satisfies Record<`${TextStyle}`, string>;

export const TextareaGroup: FC<TextareaGroupProps> = ({
  children,
  className,
  maxRows,
  minRows,
  style,
  textStyle = TextStyle.Default,
  ...props
}) => (
  <InputGroup className={className} data-disabled={props.disabled === true}>
    <InputGroupTextarea
      {...props}
      className={cn('overflow-y-auto', TextStyleClasses[textStyle])}
      style={{
        ...style,
        maxHeight: `calc(${maxRows}lh + 1.5rem)`,
        minHeight: `calc(${minRows}lh + 1.5rem)`,
      }}
    />
    <InputGroupAddon align='block-end'>{children}</InputGroupAddon>
  </InputGroup>
);
