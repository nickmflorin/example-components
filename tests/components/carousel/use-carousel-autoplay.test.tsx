import { render, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const stop = vi.fn();
const play = vi.fn();
let plugins: Record<string, unknown> = {};
let scrollSnaps: number[] = [];

const fakeApi = {
  canScrollNext: () => false,
  canScrollPrev: () => false,
  off: vi.fn(),
  on: vi.fn(),
  plugins: () => plugins,
  scrollSnapList: () => scrollSnaps,
  slideNodes: () => [] as HTMLElement[],
  slidesInView: () => [] as number[],
};

let hookReturn: [ReturnType<typeof vi.fn>, typeof fakeApi | undefined];

vi.mock('embla-carousel-react', () => ({
  default: vi.fn(() => hookReturn),
}));

const autoplayFactory = vi.fn((_options?: unknown) => ({ name: 'autoplay', play, stop }));
vi.mock('embla-carousel-autoplay', () => ({
  default: (options?: unknown) => autoplayFactory(options),
}));

function stubMatchMedia(matches: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn().mockReturnValue({
      addEventListener: vi.fn(),
      matches,
      removeEventListener: vi.fn(),
    }),
  );
}

import { Carousel } from '../../../src/shadcn/carousel/carousel';
import {
  CarouselAutoplay,
  useAutoplayPlugin,
} from '../../../src/shadcn/carousel/use-carousel-autoplay';

describe('useAutoplayPlugin', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates the plugin once and keeps the instance across rerenders', () => {
    const { rerender, result } = renderHook(() => useAutoplayPlugin(7000));
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
    expect(autoplayFactory).toHaveBeenCalledTimes(1);
    expect(autoplayFactory).toHaveBeenCalledWith({ delay: 7000, stopOnInteraction: true });
  });

  it('honors a stopOnInteraction override', () => {
    renderHook(() => useAutoplayPlugin(5000, false));
    expect(autoplayFactory).toHaveBeenCalledWith({ delay: 5000, stopOnInteraction: false });
  });
});

describe('CarouselAutoplay', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    plugins = { autoplay: { play, stop } };
    scrollSnaps = [0, 0.5];
    hookReturn = [vi.fn(), fakeApi];
  });

  it('plays when motion is allowed', () => {
    stubMatchMedia(false);
    render(
      <Carousel>
        <CarouselAutoplay />
      </Carousel>,
    );
    expect(play).toHaveBeenCalled();
    expect(stop).not.toHaveBeenCalled();
  });

  it('stops under prefers-reduced-motion', () => {
    stubMatchMedia(true);
    render(
      <Carousel>
        <CarouselAutoplay />
      </Carousel>,
    );
    /* The motion hook reads matchMedia only in an effect, so the first frame reports motion-allowed
       and a transient play() may land before stop(); the settled state is stop after every play. */
    expect(stop).toHaveBeenCalled();
    const lastStop = stop.mock.invocationCallOrder.at(-1) ?? 0;
    const lastPlay = play.mock.invocationCallOrder.at(-1) ?? 0;
    expect(lastStop).toBeGreaterThan(lastPlay);
  });

  it('touches nothing before the api initializes the plugin', () => {
    stubMatchMedia(false);
    hookReturn = [vi.fn(), undefined];
    render(
      <Carousel>
        <CarouselAutoplay />
      </Carousel>,
    );
    expect(play).not.toHaveBeenCalled();
    expect(stop).not.toHaveBeenCalled();
  });

  it('is a no-op when the carousel runs without the autoplay plugin', () => {
    stubMatchMedia(true);
    plugins = {};
    render(
      <Carousel>
        <CarouselAutoplay />
      </Carousel>,
    );
    expect(stop).not.toHaveBeenCalled();
  });

  /* Autoplay declines to initialize on a carousel with at most one snap, so play() would crash
     inside the plugin. */
  it.each<[string, number[]]>([
    ['a single snap', [0]],
    ['no snaps', []],
  ])('leaves the plugin untouched when the carousel has %s', (_label, snaps) => {
    stubMatchMedia(false);
    scrollSnaps = snaps;
    render(
      <Carousel>
        <CarouselAutoplay />
      </Carousel>,
    );
    expect(play).not.toHaveBeenCalled();
    expect(stop).not.toHaveBeenCalled();
  });
});
