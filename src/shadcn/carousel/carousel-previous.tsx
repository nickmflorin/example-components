import * as React from 'react';

import { ArrowLeft } from 'lucide-react';

import { Button } from '@/components/buttons/legacy/Button';
import { cn } from '@/lib';

import { useCarousel } from './carousel';

export const CarouselPrevious = ({
  className,
  size = 'icon',
  srLabel = 'Previous slide',
  variant = 'outline',
  ...props
}: React.ComponentProps<typeof Button> & {
  /**
   * The screen-reader label, which should be a localized string outside English UIs.
   */
  readonly srLabel?: string;
}) => {
  const { canScrollPrev, orientation, scrollPrev } = useCarousel();
  return (
    <Button
      className={cn(
        'absolute size-8 rounded-full',
        orientation === 'horizontal'
          ? 'top-1/2 -left-12 -translate-y-1/2'
          : '-top-12 left-1/2 -translate-x-1/2 rotate-90',
        className,
      )}
      data-slot='carousel-previous'
      disabled={!canScrollPrev}
      onClick={scrollPrev}
      size={size}
      variant={variant}
      {...props}
    >
      <ArrowLeft />
      <span className='sr-only'>{srLabel}</span>
    </Button>
  );
};
