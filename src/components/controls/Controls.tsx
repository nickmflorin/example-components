import type { ComponentProps, FC, ReactElement, ReactNode } from 'react';
import { cloneElement, Fragment, isValidElement } from 'react';

import type { Action, Actions } from './types';

import { cn, flattenChildren, nodeHasRenderableContent } from '@/lib';

import { ControlsOrientation } from './constants';
import { isActionObject, isActionsArray } from './types';

interface ControlsContent {
  readonly children?: (null | ReactElement | undefined)[] | null | ReactElement;
  readonly controls?: Actions;
}

type ControlsSizing = (
  | {
      /**
       * The height of the line, in pixels.
       *
       * No control inside the line is drawn taller than it.
       */
      readonly height?: `${number}px` | number;
      readonly orientation?: `${ControlsOrientation.Horizontal}`;
    }
  | { readonly height?: never; readonly orientation: `${ControlsOrientation.Vertical}` }
) & { readonly controlClassName?: string };

export type ControlsProps = ControlsSizing &
  Omit<ComponentProps<'div'>, 'children'> &
  (
    | { readonly children?: ControlsContent['children']; readonly controls?: never }
    | { readonly children?: never; readonly controls?: ControlsContent['controls'] }
  );

const readAction = (action: Action): ReactNode => {
  if (!isActionObject(action)) {
    return action;
  }
  return action.isVisible === false ? null : action.content;
};

interface ResolvedControl {
  readonly key: string;
  readonly node: ReactNode;
}

/**
 * Keys a control by its own key where it carries one, and otherwise by the position it held before
 * anything was dropped.
 *
 * React matches siblings by key, so a key taken after filtering would shift every later control
 * when one is hidden, remounting it and dropping the keyboard focus it held. The two forms are
 * prefixed apart, because a caller's key of `0` and a position of `0` are the same string.
 */
const keyControl = (node: ReactNode, position: number): string =>
  isValidElement(node) && node.key !== null ? `key-${node.key}` : `index-${position}`;

const keyRenderableControls = (nodes: readonly ReactNode[]): readonly ResolvedControl[] =>
  nodes
    .map((node, position) => ({ key: keyControl(node, position), node }))
    .filter(({ node }) => nodeHasRenderableContent(node));

const resolveControls = ({ children, controls }: ControlsContent): readonly ResolvedControl[] => {
  const elements = keyRenderableControls(Array.isArray(children) ? children : [children]);
  if (elements.length > 0) {
    return elements;
  }
  return keyRenderableControls(
    isActionsArray(controls)
      ? controls.map(action => readAction(action))
      : flattenChildren(controls),
  );
};

const classifyControl = (node: ReactNode, className: string | undefined): ReactNode =>
  className === undefined ||
  !isValidElement<{ readonly className?: string }>(node) ||
  node.type === Fragment
    ? node
    : cloneElement(node, { className: cn(node.props.className, className) });

export const Controls: FC<ControlsProps> = ({
  children,
  controlClassName,
  controls,
  height,
  orientation = ControlsOrientation.Horizontal,
  ...props
}: ControlsProps) => {
  const resolved = resolveControls({ children, controls });
  return resolved.length === 0 ? null : (
    <div
      {...props}
      className={cn(
        'flex items-center gap-2',
        {
          '*:max-h-full': height !== undefined,
          'flex-col': orientation === `${ControlsOrientation.Vertical}`,
        },
        props.className,
      )}
      data-orientation={orientation}
      data-slot='controls'
      style={{ ...props.style, height }}
    >
      {resolved.map(({ key, node }) => (
        <Fragment key={key}>{classifyControl(node, controlClassName)}</Fragment>
      ))}
    </div>
  );
};
