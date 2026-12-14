import type { FC, HTMLAttributes, ReactElement, Ref } from 'react';
import { cloneElement } from 'react';

import { useRender } from '@base-ui/react/use-render';

import type { CardStyle } from './css-length';
import type { CardOpenProps } from './types';

import { cn } from '../../lib';
import { PageBlockEndGutterContext } from '../layout/pages/context';

import { CardProvider } from './CardProvider';
import { toLength } from './css-length';
import { useCardSettings } from './hooks/use-card-settings';

interface CardElementProps extends HTMLAttributes<HTMLElement> {
  readonly paddingX?: number | string;
  readonly paddingY?: number | string;
  readonly ref?: Ref<HTMLElement>;
  readonly render?: ReactElement;
}

interface CardBaseProps extends CardElementProps {
  readonly isCollapsible?: boolean;
}

export type CardProps = CardBaseProps & CardOpenProps;

const elementPropsOf = <Props extends CardOpenProps>({
  defaultIsOpen,
  isOpen,
  onOpenChange,
  ...props
}: Props) => props;

const CardElement: FC<CardElementProps> = ({
  children,
  className,
  paddingX,
  paddingY,
  ref,
  render,
  style,
  ...props
}) => {
  const { rootRef } = useCardSettings();
  const paddingXStyle: CardStyle | undefined =
    paddingX === undefined ? undefined : { '--card-padding-x': toLength(paddingX) };
  const paddingYStyle: CardStyle | undefined =
    paddingY === undefined ? undefined : { '--card-padding-y': toLength(paddingY) };
  return useRender({
    defaultTagName: 'div',
    props: {
      ...props,
      children,
      className: cn(
        'raised-surface-controls rounded-lg border border-surface-raised-border bg-surface-raised',
        'text-card-foreground shadow-sm',
        '[--card-padding-x:1.5rem] [--card-padding-y:1rem]',
        className,
      ),
      'data-slot': 'card',
      style: { ...paddingXStyle, ...paddingYStyle, ...style },
    },
    ref: ref === undefined ? rootRef : [rootRef, ref],
    render:
      render === undefined || children === undefined
        ? render
        : cloneElement(render, undefined, children),
  });
};

export const Card: FC<CardProps> = ({ isCollapsible, paddingX, paddingY, ...props }) => (
  <PageBlockEndGutterContext value={false}>
    <CardProvider {...props} isCollapsible={isCollapsible}>
      <CardElement {...elementPropsOf(props)} paddingX={paddingX} paddingY={paddingY} />
    </CardProvider>
  </PageBlockEndGutterContext>
);
