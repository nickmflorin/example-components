import * as React from 'react';

import useEmblaCarousel from 'embla-carousel-react';

import type { UseEmblaCarouselType } from 'embla-carousel-react';

import { cn } from '@/lib';

type CarouselApi = UseEmblaCarouselType[1];
type UseCarouselParameters = Parameters<typeof useEmblaCarousel>;
type CarouselOptions = UseCarouselParameters[0];
type CarouselPlugin = UseCarouselParameters[1];

type CarouselProps = {
  readonly opts?: CarouselOptions;
  readonly orientation?: 'horizontal' | 'vertical';
  readonly plugins?: CarouselPlugin;
  readonly setApi?: (api: CarouselApi) => void;
};

type CarouselContextProps = {
  api: ReturnType<typeof useEmblaCarousel>[1];
  canScrollNext: boolean;
  canScrollPrev: boolean;
  carouselRef: ReturnType<typeof useEmblaCarousel>[0];
  scrollNext: () => void;
  scrollPrev: () => void;
} & CarouselProps;

const CarouselContext = React.createContext<CarouselContextProps | null>(null);

function useCarousel() {
  const context = React.useContext(CarouselContext);

  if (!context) {
    throw new Error('useCarousel must be used within a <Carousel />');
  }
  return context;
}

/**
 * Defines the share of a slide that must show before Embla counts it in view.
 *
 * Embla's default in-view test counts any overlapping pixel, so a neighbor bleeding into the gutter
 * never leaves the accessibility tree.
 */
const SlideInViewThreshold = 0.6;

const Carousel = ({
  children,
  className,
  opts,
  orientation = 'horizontal',
  plugins,
  setApi,
  ...props
}: CarouselProps & React.ComponentProps<'div'>) => {
  const [carouselRef, api] = useEmblaCarousel(
    {
      inViewThreshold: SlideInViewThreshold,
      ...opts,
      axis: orientation === 'horizontal' ? 'x' : 'y',
    },
    plugins,
  );
  const [canScrollPrev, setCanScrollPrev] = React.useState(false);
  const [canScrollNext, setCanScrollNext] = React.useState(false);

  const onSelect = React.useCallback((api: CarouselApi) => {
    if (!api) {
      return;
    }
    setCanScrollPrev(api.canScrollPrev());
    setCanScrollNext(api.canScrollNext());
  }, []);

  const scrollPrev = React.useCallback(() => {
    api?.scrollPrev();
  }, [api]);

  const scrollNext = React.useCallback(() => {
    api?.scrollNext();
  }, [api]);

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        scrollPrev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        scrollNext();
      }
    },
    [scrollPrev, scrollNext],
  );

  React.useEffect(() => {
    if (!api || !setApi) {
      return;
    }
    setApi(api);
  }, [api, setApi]);

  React.useEffect(() => {
    if (!api) {
      return;
    }
    onSelect(api);
    api.on('reInit', onSelect);
    api.on('select', onSelect);
    return () => {
      api?.off('select', onSelect);
      api?.off('reInit', onSelect);
    };
  }, [api, onSelect]);

  /* Embla keeps every slide in the DOM, so slides scrolled out of view are removed from the
     accessibility tree and tab order. The value slidesInView, not the selected snap, is the
     criterion for layouts showing several slides. */
  React.useEffect(() => {
    if (!api) {
      return;
    }
    const sync = () => {
      const inView = new Set(api.slidesInView());
      api.slideNodes().forEach((node, index) => {
        if (inView.has(index)) {
          node.removeAttribute('aria-hidden');
          node.removeAttribute('inert');
        } else {
          node.setAttribute('aria-hidden', 'true');
          node.setAttribute('inert', '');
        }
      });
    };
    sync();
    api.on('select', sync);
    api.on('reInit', sync);
    api.on('slidesInView', sync);
    return () => {
      api.off('select', sync);
      api.off('reInit', sync);
      api.off('slidesInView', sync);
    };
  }, [api]);
  return (
    <CarouselContext.Provider
      value={{
        api,
        canScrollNext,
        canScrollPrev,
        carouselRef,
        opts,
        orientation,
        scrollNext,
        scrollPrev,
      }}
    >
      <div
        aria-roledescription='carousel'
        className={cn('relative', className)}
        data-slot='carousel'
        onKeyDownCapture={handleKeyDown}
        role='region'
        {...props}
      >
        {children}
      </div>
    </CarouselContext.Provider>
  );
};

export { Carousel, type CarouselApi, useCarousel };
