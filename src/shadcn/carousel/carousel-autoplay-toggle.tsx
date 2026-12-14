import * as React from 'react';

import { Pause, Play } from 'lucide-react';

import { cn } from '@/lib';

import { useCarousel } from './carousel';

export interface CarouselAutoplayToggleProps extends React.ComponentProps<'button'> {
  /**
   * The `aria-label` shown while rotation is running, when the button pauses it.
   */
  readonly pauseLabel: string;
  /**
   * The `aria-label` shown while rotation is stopped, when the button resumes it.
   */
  readonly playLabel: string;
}

/**
 * Resolves the autoplay plugin of a carousel api, or undefined for a carousel running without it.
 *
 * Embla's augmented `EmblaPluginsType` claims `autoplay` always exists, and the optional call keeps
 * the result `| undefined` for a carousel without the plugin.
 */
const autoplayPluginOf = (api: ReturnType<typeof useCarousel>['api']) => api?.plugins().autoplay;

/**
 * Renders the visible pause and resume control that success criterion 2.2.2 of the Web Content
 * Accessibility Guidelines (WCAG) requires for auto-updating content.
 *
 * The `prefers-reduced-motion` setting is an operating system accommodation and `stopOnInteraction`
 * is a side effect, so neither is a discoverable, per-widget way to stop the rotation.
 *
 * Nothing renders for a carousel running without the autoplay plugin or with at most one snap,
 * because Autoplay leaves itself uninitialized on such a carousel and `play()` on it would crash.
 */
export const CarouselAutoplayToggle = ({
  className,
  pauseLabel,
  playLabel,
  ...props
}: CarouselAutoplayToggleProps) => {
  const { api } = useCarousel();
  const [playing, setPlaying] = React.useState(false);
  const [hasAutoplay, setHasAutoplay] = React.useState(false);

  React.useEffect(() => {
    const autoplay = autoplayPluginOf(api);
    if (!api || !autoplay || api.scrollSnapList().length <= 1) {
      return;
    }
    setHasAutoplay(true);
    setPlaying(autoplay.isPlaying());
    const onPlay = () => setPlaying(true);
    const onStop = () => setPlaying(false);
    api.on('autoplay:play', onPlay);
    api.on('autoplay:stop', onStop);
    return () => {
      api.off('autoplay:play', onPlay);
      api.off('autoplay:stop', onStop);
    };
  }, [api]);

  if (!hasAutoplay) {
    return null;
  }

  const toggle = () => {
    const autoplay = autoplayPluginOf(api);
    if (!api || !autoplay || api.scrollSnapList().length <= 1) {
      return;
    }
    if (autoplay.isPlaying()) {
      autoplay.stop();
    } else {
      autoplay.play();
    }
  };
  return (
    <button
      /* The label names the action and flips, so it carries no aria-pressed: a renaming label and a
         pressed state describe opposite things. */
      aria-label={playing ? pauseLabel : playLabel}
      className={cn(
        'flex h-8 w-8 items-center justify-center rounded-full border border-border',
        'text-foreground/70 transition-colors',
        'hover:text-foreground hover:border-foreground/40',
        className,
      )}
      data-slot='carousel-autoplay-toggle'
      onClick={toggle}
      type='button'
      {...props}
    >
      {playing ? (
        <Pause aria-hidden='true' className='h-3.5 w-3.5' />
      ) : (
        <Play aria-hidden='true' className='h-3.5 w-3.5' />
      )}
    </button>
  );
};
