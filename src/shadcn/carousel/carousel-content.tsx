import * as React from 'react';

import { cn } from '@/lib';

import { useCarousel } from './carousel';

export const CarouselContent = ({ className, ...props }: React.ComponentProps<'div'>) => {
  const { carouselRef, orientation } = useCarousel();
  return (
    <div className='overflow-hidden' data-slot='carousel-content' ref={carouselRef}>
      <div
        className={cn('flex', orientation === 'horizontal' ? '-ml-4' : '-mt-4 flex-col', className)}
        {...props}
      />
    </div>
  );
};
