import type { FC, ReactNode } from 'react';

import { nodeHasRenderableContent } from '../../lib/react';

import { FieldBody } from './FieldBody';

export interface FieldStackProps {
  readonly children?: ReactNode;
  readonly description?: ReactNode;
  readonly label: ReactNode;
  /**
   * The field's helper text or error, shown beneath the children.
   */
  readonly message?: ReactNode;
}

interface LabelGroupProps extends Pick<FieldStackProps, 'description' | 'label'> {}

const LabelGroup: FC<LabelGroupProps> = ({ description, label }) => {
  if (!nodeHasRenderableContent(description)) {
    return label;
  }
  return (
    <div className='flex flex-col gap-2'>
      {label}
      {description}
    </div>
  );
};

export const FieldStack: FC<FieldStackProps> = ({ children, description, label, message }) => (
  <>
    <LabelGroup description={description} label={label} />
    <FieldBody
      className='[&>[data-slot=field-error],&>[data-slot=field-helper-text]]:pl-1.5'
      message={message}
    >
      {children}
    </FieldBody>
  </>
);
