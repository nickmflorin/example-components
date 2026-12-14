import * as React from 'react';

import { cn } from '@/lib';

import { useCarousel } from './carousel';

export interface CarouselDotsProps extends React.ComponentProps<'div'> {
  /**
   * The dot count to render before the Embla api hydrates (during server rendering and the first
   * client frame). Once the api reports, its snap list wins.
   */
  readonly count?: number;
  /**
   * The `aria-label` template for a dot, where '{n}' is the 1-based slide number.
   */
  readonly label: string;
}

/**
 * Renders the slide dots of a carousel.
 *
 * The dots belong inside `<Carousel />` so they share the labelled region they navigate.
 */
export const CarouselDots = ({ className, count = 0, label, ...props }: CarouselDotsProps) => {
  const { api } = useCarousel();
  const [selected, setSelected] = React.useState(0);
  const [snapCount, setSnapCount] = React.useState(0);

  React.useEffect(() => {
    if (!api) {
      return;
    }
    const sync = () => {
      setSelected(api.selectedScrollSnap());
      setSnapCount(api.scrollSnapList().length);
    };
    sync();
    api.on('select', sync);
    api.on('reInit', sync);
    return () => {
      api.off('select', sync);
      api.off('reInit', sync);
    };
  }, [api]);

  const dots = snapCount || count;
  return (
    <div
      className={cn('flex justify-center gap-2', className)}
      data-slot='carousel-dots'
      {...props}
    >
      {Array.from({ length: dots }, (_, index) => (
        <button
          aria-current={index === selected ? 'true' : undefined}
          aria-label={label.replace('{n}', String(index + 1))}
          className={
            index === selected
              ? 'h-2.5 w-6 rounded-full bg-primary transition-all'
              : 'h-2.5 w-2.5 rounded-full bg-foreground/25 hover:bg-foreground/40 transition-all'
          }
          data-slot='carousel-dot'
          key={index}
          onClick={() => api?.scrollTo(index)}
          type='button'
        />
      ))}
    </div>
  );
};
