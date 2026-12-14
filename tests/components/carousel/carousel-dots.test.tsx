import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

type CarouselListener = (api?: unknown) => void;

const scrollTo = vi.fn();
const on = vi.fn<(event: string, listener: CarouselListener) => void>();
const off = vi.fn();
let selectedSnap = 0;
let snapList = [0, 1];

const fakeApi = {
  canScrollNext: () => false,
  canScrollPrev: () => false,
  off,
  on,
  scrollSnapList: () => snapList,
  scrollTo,
  selectedScrollSnap: () => selectedSnap,
  slideNodes: () => [] as HTMLElement[],
  slidesInView: () => [] as number[],
};

let hookReturn: [ReturnType<typeof vi.fn>, typeof fakeApi | undefined];

vi.mock('embla-carousel-react', () => ({
  default: vi.fn(() => hookReturn),
}));

import { Carousel } from '../../../src/shadcn/carousel/carousel';
import { CarouselDots } from '../../../src/shadcn/carousel/carousel-dots';

const listenerFor = (event: string): CarouselListener => {
  const listener = on.mock.calls.find(([name]) => name === event)?.[1];
  if (listener === undefined) {
    throw new TypeError(`No '${event}' listener was registered on the carousel api.`);
  }
  return listener;
};

function renderDots(props: Partial<React.ComponentProps<typeof CarouselDots>> = {}) {
  return render(
    <Carousel>
      <CarouselDots label='Go to slide {n}' {...props} />
    </Carousel>,
  );
}

describe('CarouselDots', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    selectedSnap = 0;
    snapList = [0, 1];
    hookReturn = [vi.fn(), fakeApi];
  });

  it('renders a labelled dot per snap with the first active', () => {
    renderDots();
    expect(screen.getByRole('button', { name: 'Go to slide 1' })).toHaveAttribute(
      'aria-current',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Go to slide 2' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('clicks scroll to the snap, and a select event moves the active dot', () => {
    renderDots();
    fireEvent.click(screen.getByRole('button', { name: 'Go to slide 2' }));
    expect(scrollTo).toHaveBeenCalledWith(1);

    const sync = listenerFor('select');
    selectedSnap = 1;
    act(() => {
      sync();
    });
    expect(screen.getByRole('button', { name: 'Go to slide 2' })).toHaveAttribute(
      'aria-current',
      'true',
    );
  });

  it('re-reads the snap list on reInit', () => {
    renderDots();
    expect(screen.getAllByRole('button')).toHaveLength(2);
    const sync = listenerFor('reInit');
    snapList = [0, 1, 2];
    act(() => {
      sync();
    });
    expect(screen.getAllByRole('button')).toHaveLength(3);
  });

  it('falls back to the count prop before the api hydrates, and clicks no-op', () => {
    hookReturn = [vi.fn(), undefined];
    renderDots({ count: 2 });
    const dots = screen.getAllByRole('button');
    expect(dots).toHaveLength(2);
    fireEvent.click(dots[1]);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('renders nothing without an api or a count', () => {
    hookReturn = [vi.fn(), undefined];
    renderDots();
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });

  it('detaches both listeners on unmount', () => {
    const { unmount } = renderDots();
    unmount();
    expect(off).toHaveBeenCalledWith('select', expect.any(Function));
    expect(off).toHaveBeenCalledWith('reInit', expect.any(Function));
  });
});
