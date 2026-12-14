import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib/class-names';
import { nodeHasRenderableContent } from '../../lib/react';

import { FieldMessage } from './FieldMessage';

export interface FieldErrorProps extends ComponentProps<'div'> {
  readonly errors?: (undefined | { readonly message?: string })[];
}

export const FieldError: FC<FieldErrorProps> = ({ children, errors, ...props }) => {
  const content = nodeHasRenderableContent(children)
    ? children
    : Array.from(new Set(errors?.flatMap(error => error?.message?.trim() || [])), message => (
        <div key={message}>{message}</div>
      ));

  if (!nodeHasRenderableContent(content)) {
    return null;
  }
  return (
    <FieldMessage
      {...props}
      className={cn('text-destructive', props.className)}
      data-slot='field-error'
      role='alert'
    >
      {content}
    </FieldMessage>
  );
};
