import type { FC, ReactNode } from 'react';

import type { ControlSize } from '../../../appearance/enums';
import type { BaseButtonProps } from '../../buttons/BaseButton';

import { nodeHasRenderableContent } from '../../../lib';
import { BaseButton } from '../../buttons/BaseButton';
import { useFieldControl } from '../../forms/hooks/use-field-control';
import { InputShell } from '../InputShell';

const AriaExpandedStates = { false: false, true: true } as const satisfies Record<
  `${NonNullable<BaseButtonProps['aria-expanded']>}`,
  boolean
>;

export interface SelectButtonProps extends Omit<BaseButtonProps, 'asChild' | 'children'> {
  readonly children?: ReactNode;
  readonly leading?: ReactNode;
  readonly placeholder?: ReactNode;
  readonly size?: `${ControlSize}`;
}

export const SelectButton: FC<SelectButtonProps> = buttonProps => {
  const { children, className, leading, placeholder, size, ...props } =
    useFieldControl(buttonProps);
  return (
    <InputShell
      asChild
      className={className}
      content={
        nodeHasRenderableContent(children) ? (
          <span className='truncate'>{children}</span>
        ) : (
          <span className='truncate text-muted-foreground'>{placeholder}</span>
        )
      }
      isOpen={
        props['aria-expanded'] === undefined
          ? undefined
          : AriaExpandedStates[`${props['aria-expanded']}`]
      }
      leading={leading}
      size={size}
    >
      <BaseButton type='button' {...props} className='focus-visible:ring-0' />
    </InputShell>
  );
};
