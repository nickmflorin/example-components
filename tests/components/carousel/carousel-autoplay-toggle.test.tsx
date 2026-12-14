import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const stop = vi.fn();
const play = vi.fn();
let isPlaying = true;
let plugins: Record<string, unknown> = {};
let scrollSnaps: number[] = [];
const on = vi.fn<(event: string, listener: () => void) => void>();
const off = vi.fn();

const registeredListener = (event: string): (() => void) => {
  const listener = on.mock.calls.find(([name]) => name === event)?.[1];
  if (listener === undefined) {
    throw new Error(`No listener was registered for ${event}.`);
  }
  return listener;
};

const fakeApi = {
  canScrollNext: () => false,
  canScrollPrev: () => false,
  off,
  on,
  plugins: () => plugins,
  scrollSnapList: () => scrollSnaps,
  slideNodes: () => [] as HTMLElement[],
  slidesInView: () => [] as number[],
};

let hookReturn: [ReturnType<typeof vi.fn>, typeof fakeApi | undefined];

vi.mock('embla-carousel-react', () => ({
  default: vi.fn(() => hookReturn),
}));

import { Carousel } from '../../../src/shadcn/carousel/carousel';
import { CarouselAutoplayToggle } from '../../../src/shadcn/carousel/carousel-autoplay-toggle';

function renderToggle() {
  return render(
    <Carousel>
      <CarouselAutoplayToggle pauseLabel='Pause rotation' playLabel='Resume rotation' />
    </Carousel>,
  );
}

describe('CarouselAutoplayToggle', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    isPlaying = true;
    plugins = { autoplay: { isPlaying: () => isPlaying, play, stop } };
    scrollSnaps = [0, 0.5];
    hookReturn = [vi.fn(), fakeApi];
  });

  it('shows the pause affordance while rotating and stops on click', () => {
    renderToggle();
    const button = screen.getByRole('button', { name: 'Pause rotation' });
    fireEvent.click(button);
    expect(stop).toHaveBeenCalled();
  });

  it('reflects a stop from ANY source through the plugin events, then resumes on click', () => {
    renderToggle();
    const onStop = registeredListener('autoplay:stop');
    isPlaying = false;
    act(() => {
      onStop();
    });
    const button = screen.getByRole('button', { name: 'Resume rotation' });
    fireEvent.click(button);
    expect(play).toHaveBeenCalled();

    const onPlay = registeredListener('autoplay:play');
    isPlaying = true;
    act(() => {
      onPlay();
    });
    expect(screen.getByRole('button', { name: 'Pause rotation' })).toBeTruthy();
  });

  it('starts from the plugin state when rotation is already stopped', () => {
    isPlaying = false;
    renderToggle();
    expect(screen.getByRole('button', { name: 'Resume rotation' })).toBeTruthy();
  });

  it('renders nothing without the autoplay plugin', () => {
    plugins = {};
    renderToggle();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('renders nothing before the api exists', () => {
    hookReturn = [vi.fn(), undefined];
    renderToggle();
    expect(screen.queryByRole('button')).toBeNull();
  });

  /* Autoplay declines to initialize on a carousel with at most one snap, so there is nothing to
     drive. */
  it.each<[string, number[]]>([
    ['a single snap', [0]],
    ['no snaps', []],
  ])('renders nothing when the carousel has %s', (_label, snaps) => {
    scrollSnaps = snaps;
    renderToggle();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('survives the plugin vanishing between render and click', () => {
    renderToggle();
    const button = screen.getByRole('button', { name: 'Pause rotation' });
    plugins = {};
    fireEvent.click(button);
    expect(stop).not.toHaveBeenCalled();
    expect(play).not.toHaveBeenCalled();
  });

  it('survives the api vanishing between render and click', () => {
    const { rerender } = renderToggle();
    const button = screen.getByRole('button', { name: 'Pause rotation' });
    hookReturn = [vi.fn(), undefined];
    rerender(
      <Carousel>
        <CarouselAutoplayToggle pauseLabel='Pause rotation' playLabel='Resume rotation' />
      </Carousel>,
    );
    fireEvent.click(button);
    expect(stop).not.toHaveBeenCalled();
    expect(play).not.toHaveBeenCalled();
  });

  it('survives the snap list collapsing between render and click', () => {
    renderToggle();
    const button = screen.getByRole('button', { name: 'Pause rotation' });
    scrollSnaps = [0];
    fireEvent.click(button);
    expect(stop).not.toHaveBeenCalled();
    expect(play).not.toHaveBeenCalled();
  });

  it('detaches the plugin listeners on unmount', () => {
    const { unmount } = renderToggle();
    unmount();
    expect(off).toHaveBeenCalledWith('autoplay:play', expect.any(Function));
    expect(off).toHaveBeenCalledWith('autoplay:stop', expect.any(Function));
  });
});
