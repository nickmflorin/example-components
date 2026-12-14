import type { FC, HTMLAttributes, ReactElement, ReactNode } from 'react';
import { cloneElement, isValidElement } from 'react';

import type { CardActionProps } from './CardAction';
import type { CardStyle } from './css-length';

import { mergeAxes } from '../../appearance/precedence';
import { cn } from '../../lib';
import { slotAnyNode, slotNode } from '../../lib/react/slot';

import { CardAction } from './CardAction';
import { CardCollapseButton } from './CardCollapseButton';
import { CardDescription } from './CardDescription';
import { CardTitle } from './CardTitle';
import { CardSize, CardSizeClassNames } from './constants';
import { toLength } from './css-length';
import { useCardSettings } from './hooks/use-card-settings';

export interface CardHeaderProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  readonly actions?: ReactNode;
  readonly collapseButton?: ReactNode;
  readonly description?: ReactNode;
  readonly height?: number | string;
  readonly isInteractive?: boolean;
  readonly lineHeight?: number | string;
  readonly size?: `${CardSize}`;
  readonly title?: ReactNode;
}

const DefaultCollapseButton = <CardCollapseButton />;

const headerStyle = (
  height: number | string | undefined,
  lineHeight: number | string | undefined,
): CardStyle | undefined => {
  if (height === undefined) {
    return lineHeight === undefined ? undefined : { '--card-title-leading': toLength(lineHeight) };
  }
  if (lineHeight === undefined) {
    return {
      '--card-title-leading': `calc(${toLength(height)} - 2 * var(--card-header-py))`,
      minHeight: toLength(height),
    };
  }
  return {
    '--card-header-py': `calc((${toLength(height)} - ${toLength(lineHeight)}) / 2)`,
    '--card-title-leading': toLength(lineHeight),
    minHeight: toLength(height),
  };
};

const isActionPart = (node: ReactNode): node is ReactElement<CardActionProps> =>
  isValidElement(node) && node.type === CardAction;

export const CardHeader: FC<CardHeaderProps> = ({
  actions,
  children,
  className,
  collapseButton = DefaultCollapseButton,
  description,
  height,
  isInteractive = false,
  lineHeight,
  size,
  style,
  title,
  ...props
}) => {
  const settings = useCardSettings({ strict: false });
  const isCollapsible = settings?.isCollapsible ?? false;
  const titleSlot = slotAnyNode(title, 'title', CardTitle);
  const descriptionSlot = slotNode(description, 'description', CardDescription);
  const trailingButton = isCollapsible ? collapseButton : null;
  return (
    <div
      {...props}
      className={cn(
        'group relative flex items-start gap-4 px-(--card-padding-x) py-(--card-header-py)',
        '[--card-header-py:var(--card-padding-y)] [--card-title-leading:2rem]',
        mergeAxes('CardHeader', className, {
          size: { fallback: CardSize.Medium, record: CardSizeClassNames, value: size },
        }),
      )}
      data-interactive={isInteractive && isCollapsible ? '' : undefined}
      data-slot='card-header'
      style={{ ...headerStyle(height, lineHeight), ...style }}
    >
      {titleSlot === null && descriptionSlot === null ? null : (
        <div className='flex min-w-0 flex-1 flex-col gap-1'>
          {titleSlot}
          {descriptionSlot}
        </div>
      )}
      {children}
      {isActionPart(actions)
        ? cloneElement(actions, undefined, actions.props.children, trailingButton)
        : slotAnyNode(
            <>
              {actions}
              {trailingButton}
            </>,
            'actions',
            CardAction,
          )}
    </div>
  );
};
