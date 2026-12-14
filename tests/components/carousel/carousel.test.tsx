import * as React from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

type CarouselListener = (api?: unknown) => void;

const scrollPrev = vi.fn();
const scrollNext = vi.fn();
const on = vi.fn<(event: string, listener: CarouselListener) => void>();
const off = vi.fn();
let canScroll = { next: false, prev: false };
let slideNodes: HTMLElement[] = [];
let slidesInView: number[] = [];

const fakeApi = {
  canScrollNext: () => canScroll.next,
  canScrollPrev: () => canScroll.prev,
  off,
  on,
  scrollNext,
  scrollPrev,
  slideNodes: () => slideNodes,
  slidesInView: () => slidesInView,
};

let hookReturn: [ReturnType<typeof vi.fn>, typeof fakeApi | undefined];

vi.mock('embla-carousel-react', () => ({
  default: vi.fn(() => hookReturn),
}));

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '../../../src/shadcn/carousel';

const listenerFor = (event: string): CarouselListener => {
  const listener = on.mock.calls.find(([name]) => name === event)?.[1];
  if (listener === undefined) {
    throw new TypeError(`No '${event}' listener was registered on the carousel api.`);
  }
  return listener;
};

function renderCarousel(props: React.ComponentProps<typeof Carousel> = {}) {
  return render(
    <Carousel {...props}>
      <CarouselContent>
        <CarouselItem>one</CarouselItem>
        <CarouselItem>two</CarouselItem>
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>,
  );
}

describe('Carousel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    canScroll = { next: false, prev: false };
    slideNodes = [];
    slidesInView = [];
    hookReturn = [vi.fn(), fakeApi];
  });

  it('useCarousel outside a <Carousel /> throws', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<CarouselContent />)).toThrow(/within a <Carousel/);
    spy.mockRestore();
  });

  it('renders region and slide semantics', () => {
    renderCarousel();
    const region = screen.getByRole('region');
    expect(region).toHaveAttribute('aria-roledescription', 'carousel');
    const slides = screen.getAllByRole('group');
    expect(slides).toHaveLength(2);
    expect(slides[0]).toHaveAttribute('aria-roledescription', 'slide');
    expect(slides[0].className).toContain('pl-4');
  });

  it('vertical orientation flips layout classes', () => {
    renderCarousel({ orientation: 'vertical' });
    expect(screen.getAllByRole('group')[0].className).toContain('pt-4');
    expect(screen.getByRole('button', { name: /previous slide/i }).className).toContain('-top-12');
    expect(screen.getByRole('button', { name: /next slide/i }).className).toContain('-bottom-12');
  });

  it('arrow keys scroll; other keys do not', () => {
    renderCarousel();
    const region = screen.getByRole('region');
    fireEvent.keyDown(region, { key: 'ArrowLeft' });
    expect(scrollPrev).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(region, { key: 'ArrowRight' });
    expect(scrollNext).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(region, { key: 'Enter' });
    expect(scrollPrev).toHaveBeenCalledTimes(1);
    expect(scrollNext).toHaveBeenCalledTimes(1);
  });

  it('previous/next buttons disable on scroll bounds and scroll on click', () => {
    canScroll = { next: true, prev: true };
    renderCarousel();
    const prev = screen.getByRole('button', { name: /previous slide/i });
    const next = screen.getByRole('button', { name: /next slide/i });
    expect(prev).toBeEnabled();
    expect(next).toBeEnabled();
    fireEvent.click(prev);
    expect(scrollPrev).toHaveBeenCalledTimes(1);
    fireEvent.click(next);
    expect(scrollNext).toHaveBeenCalledTimes(1);
  });

  it('buttons are disabled when the api cannot scroll', () => {
    renderCarousel();
    expect(screen.getByRole('button', { name: /previous slide/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /next slide/i })).toBeDisabled();
  });

  it('hands the api to setApi and re-reads scroll state on select and reInit', () => {
    canScroll = { next: true, prev: false };
    const setApi = vi.fn();
    renderCarousel({ setApi });
    expect(setApi).toHaveBeenCalledWith(fakeApi);
    expect(on).toHaveBeenCalledWith('select', expect.any(Function));
    expect(on).toHaveBeenCalledWith('reInit', expect.any(Function));

    canScroll = { next: false, prev: true };
    const onSelect = listenerFor('select');
    fireEvent.keyDown(screen.getByRole('region'), { key: 'a' });
    React.act(() => {
      onSelect(fakeApi);
    });
    expect(screen.getByRole('button', { name: /previous slide/i })).toBeEnabled();
    expect(screen.getByRole('button', { name: /next slide/i })).toBeDisabled();
  });

  it('ignores select events that arrive without an api', () => {
    canScroll = { next: true, prev: true };
    renderCarousel();
    const onSelect = listenerFor('select');
    React.act(() => {
      onSelect(undefined);
    });
    expect(screen.getByRole('button', { name: /previous slide/i })).toBeEnabled();
  });

  it('renders without an api: no setApi call, arrows no-op, unmount is safe', () => {
    hookReturn = [vi.fn(), undefined];
    const setApi = vi.fn();
    const { unmount } = renderCarousel({ setApi });
    expect(setApi).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByRole('region'), { key: 'ArrowLeft' });
    fireEvent.keyDown(screen.getByRole('region'), { key: 'ArrowRight' });
    expect(scrollPrev).not.toHaveBeenCalled();
    expect(scrollNext).not.toHaveBeenCalled();
    unmount();
    expect(off).not.toHaveBeenCalled();
  });

  it('nav buttons accept localized screen-reader labels', () => {
    render(
      <Carousel>
        <CarouselPrevious srLabel='Diapositive précédente' />
        <CarouselNext srLabel='Diapositive suivante' />
      </Carousel>,
    );
    expect(screen.getByRole('button', { name: 'Diapositive précédente' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Diapositive suivante' })).toBeTruthy();
  });

  it('hides out-of-view slides from the a11y tree and tab order', () => {
    slideNodes = [document.createElement('div'), document.createElement('div')];
    slidesInView = [0];
    renderCarousel();
    expect(slideNodes[1].getAttribute('aria-hidden')).toBe('true');
    expect(slideNodes[1].hasAttribute('inert')).toBe(true);
    expect(slideNodes[0].hasAttribute('aria-hidden')).toBe(false);
  });

  it('re-exposes a slide once it scrolls into view, and hides the one it replaced', () => {
    slideNodes = [document.createElement('div'), document.createElement('div')];
    slidesInView = [0];
    renderCarousel();
    slidesInView = [1];
    const sync = listenerFor('slidesInView');
    React.act(() => {
      sync();
    });
    expect(slideNodes[0].getAttribute('aria-hidden')).toBe('true');
    expect(slideNodes[1].hasAttribute('aria-hidden')).toBe(false);
    expect(slideNodes[1].hasAttribute('inert')).toBe(false);
  });

  it('detaches both the select and reInit listeners on unmount', () => {
    const { unmount } = renderCarousel();
    unmount();
    expect(off).toHaveBeenCalledWith('select', expect.any(Function));
    expect(off).toHaveBeenCalledWith('reInit', expect.any(Function));
  });
});
