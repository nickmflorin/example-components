import * as React from 'react';

import Autoplay from 'embla-carousel-autoplay';

import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';

import { useCarousel } from './carousel';

/**
 * Returns a stable Autoplay plugin instance for the component's lifetime, because a changing
 * plugins-array identity would force Embla re-inits on every render.
 *
 * Both arguments are read once, at first render, to keep the plugin identity stable, so a later
 * change is ignored and a value expected to change silently has no effect.
 */
export function useAutoplayPlugin(delayMs: number, stopOnInteraction = true) {
  const ref = React.useRef<null | ReturnType<typeof Autoplay>>(null);
  ref.current ??= Autoplay({ delay: delayMs, stopOnInteraction });
  return ref.current;
}

/**
 * Resolves the autoplay plugin of a carousel api, or undefined for a carousel running without it.
 *
 * Embla's augmented `EmblaPluginsType` claims `autoplay` always exists, and the optional call keeps
 * the result `| undefined` for a carousel without the plugin.
 */
const autoplayPluginOf = (api: ReturnType<typeof useCarousel>['api']) => api?.plugins().autoplay;

/**
 * Applies the reduced-motion policy to an autoplaying carousel from inside the carousel context.
 *
 * The policy is gated on the Embla api and the snap count because Autoplay registers itself even on
 * a carousel it declined to initialize (one slide or none), so the plugin's presence does not imply
 * it is operable: `play()` on an uninitialized plugin crashes reading the timer state init never
 * set. A single slide has nothing to rotate, so the policy stands down entirely.
 *
 * Reduced motion is honored in script rather than in CSS because the rotation is a JavaScript
 * timer, not a CSS animation.
 */
export const CarouselAutoplay = () => {
  const { api } = useCarousel();
  const prefersReducedMotion = usePrefersReducedMotion();

  React.useEffect(() => {
    const autoplay = autoplayPluginOf(api);
    if (!api || !autoplay || api.scrollSnapList().length <= 1) {
      return;
    }
    if (prefersReducedMotion) {
      autoplay.stop();
    } else {
      autoplay.play();
    }
  }, [api, prefersReducedMotion]);
  return null;
};
