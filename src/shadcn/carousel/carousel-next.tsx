import * as React from 'react';

import { ArrowRight } from 'lucide-react';

import { Button } from '@/components/buttons/legacy/Button';
import { cn } from '@/lib';

import { useCarousel } from './carousel';

export const CarouselNext = ({
  className,
  size = 'icon',
  srLabel = 'Next slide',
  variant = 'outline',
  ...props
}: React.ComponentProps<typeof Button> & {
  /**
   * The screen-reader label, which should be a localized string outside English UIs.
   */
  readonly srLabel?: string;
}) => {
  const { canScrollNext, orientation, scrollNext } = useCarousel();
  return (
    <Button
      className={cn(
        'absolute size-8 rounded-full',
        orientation === 'horizontal'
          ? 'top-1/2 -right-12 -translate-y-1/2'
          : '-bottom-12 left-1/2 -translate-x-1/2 rotate-90',
        className,
      )}
      data-slot='carousel-next'
      disabled={!canScrollNext}
      onClick={scrollNext}
      size={size}
      variant={variant}
      {...props}
    >
      <ArrowRight />
      <span className='sr-only'>{srLabel}</span>
    </Button>
  );
};
