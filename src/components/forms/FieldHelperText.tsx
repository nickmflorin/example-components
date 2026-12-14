import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib/class-names';
import { nodeHasRenderableContent } from '../../lib/react';

import { FieldMessage } from './FieldMessage';

export interface FieldHelperTextProps extends ComponentProps<'div'> {}

export const FieldHelperText: FC<FieldHelperTextProps> = ({ children, ...props }) => {
  if (!nodeHasRenderableContent(children)) {
    return null;
  }
  return (
    <FieldMessage
      {...props}
      className={cn('text-muted-foreground', props.className)}
      data-slot='field-helper-text'
    >
      {children}
    </FieldMessage>
  );
};
