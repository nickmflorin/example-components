import type { ComponentProps, FC, MouseEvent } from 'react';

import { InputGroupAddon as RegistryInputGroupAddon } from '../../../shadcn/input-group';

const FieldSelector = '[data-slot=input-group-control]';

const InteractiveSelector = [
  'a[href]',
  'button',
  'input',
  'label',
  'select',
  'textarea',
  '[contenteditable]',
  '[role=button]',
  '[role=checkbox]',
  '[role=link]',
  '[role=menuitem]',
  '[role=option]',
  '[role=switch]',
  '[role=tab]',
  '[tabindex]',
].join(',');

const isInteractiveClick = ({
  currentTarget,
  nativeEvent,
}: MouseEvent<HTMLDivElement>): boolean => {
  const path = nativeEvent.composedPath();
  const boundary = path.indexOf(currentTarget);
  if (boundary === -1) {
    return true;
  }
  return path
    .slice(0, boundary + 1)
    .some(node => node instanceof Element && node.matches(InteractiveSelector));
};

const focusGroupField = (event: MouseEvent<HTMLDivElement>): void => {
  if (isInteractiveClick(event)) {
    return;
  }
  event.currentTarget.parentElement?.querySelector<HTMLElement>(FieldSelector)?.focus();
};

export const InputGroupAddon: FC<ComponentProps<typeof RegistryInputGroupAddon>> = ({
  onClick,
  ...props
}) => (
  <RegistryInputGroupAddon
    {...props}
    onClick={event => {
      onClick?.(event);
      focusGroupField(event);
    }}
  />
);
