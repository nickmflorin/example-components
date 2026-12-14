import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib';
import { Button } from '../buttons/legacy/Button';

type FileActionButtonColor = 'danger' | 'primary';

export interface FileActionButtonProps extends Omit<
  ComponentProps<typeof Button>,
  'size' | 'variant'
> {
  /**
   * The tint the control takes on hover and focus, where `danger` marks an action that destroys
   * something the reader cannot get back.
   *
   * @default 'primary'
   */
  readonly color?: FileActionButtonColor;
  readonly size?: Extract<ComponentProps<typeof Button>['size'], `icon-${string}`>;
}

/**
 * Defines the hover and focus treatment each color takes.
 *
 * Both are written out rather than assembled around the color token, because Tailwind extracts
 * class names from source text: a name built from the prop appears in no source file, so the
 * utilities behind it are never generated and the control tints nothing at all.
 */
const ColorClasses: Record<FileActionButtonColor, string> = {
  danger: cn(
    'hover:bg-destructive/12 hover:text-destructive/80',
    'focus-visible:bg-destructive/12 focus-visible:text-destructive/80',
    'focus-visible:ring-destructive/40',
    'dark:hover:bg-destructive/12 dark:focus-visible:bg-destructive/12',
  ),
  primary: cn(
    'hover:bg-primary/12 hover:text-primary/80',
    'focus-visible:bg-primary/12 focus-visible:text-primary/80',
    'focus-visible:ring-primary/40',
    'dark:hover:bg-primary/12 dark:focus-visible:bg-primary/12',
  ),
};

export const FileActionButton: FC<FileActionButtonProps> = ({
  color = 'primary',
  size,
  ...props
}) => (
  <Button
    {...props}
    className={cn(
      'rounded-sm text-muted-foreground/60',
      { 'size-6.5': size === undefined },
      ColorClasses[color],
      props.className,
    )}
    size={size ?? 'icon-sm'}
    variant='ghost'
  />
);
