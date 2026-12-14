import type { FC } from 'react';

import { ChevronDown } from 'lucide-react';

import type { ButtonProps } from '../buttons/legacy/Button';

import { cn } from '../../lib';
import { Button } from '../buttons/legacy/Button';

import { useCard } from './hooks/use-card';

export interface CardCollapseButtonProps extends Omit<
  ButtonProps,
  | 'aria-controls'
  | 'aria-expanded'
  | 'aria-label'
  | 'aria-labelledby'
  | 'children'
  | 'icon'
  | 'iconPosition'
  | 'onClick'
  | 'ref'
> {
  readonly 'aria-label'?: string;
}

/**
 * Renders the button that opens and closes its card, and nothing when the card cannot collapse.
 *
 * In an interactive header a stretched `::after` overlay makes the whole header the click target,
 * because wrapping the header in a button would nest a button inside a button, which is invalid
 * HTML. Its `aria-controls` is set only while the content region is in the page, since the
 * attribute must point at an element that exists.
 */
export const CardCollapseButton: FC<CardCollapseButtonProps> = ({
  'aria-label': ariaLabel,
  className,
  size = 'icon-sm',
  ...props
}) => {
  const { contentId, isCollapsible, isOpen, titleId, toggle, triggerRef } = useCard();
  if (!isCollapsible) {
    return null;
  }
  return (
    <Button
      {...props}
      aria-controls={isOpen ? contentId : undefined}
      aria-expanded={isOpen}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabel === undefined ? titleId : undefined}
      className={cn(
        {
          'group-data-[interactive]:after:absolute group-data-[interactive]:after:inset-0': !isOpen,
        },
        className,
      )}
      data-slot='card-collapse-button'
      icon={
        <ChevronDown
          className={cn('transition-transform motion-reduce:transition-none', {
            'rotate-180': isOpen,
          })}
        />
      }
      onClick={toggle}
      ref={triggerRef}
      size={size}
      type='button'
      variant='ghost'
    />
  );
};
