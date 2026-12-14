import type { ComponentProps, FC } from 'react';
import { useCallback, useState } from 'react';

import { parseInitials } from '@example/lib/formatting';

import { cn } from '../../lib';

import { AvatarSize } from './types';

const AvatarSizeClasses = {
  [AvatarSize.Lg]: { box: 'size-22', text: 'text-2xl' },
  [AvatarSize.Md]: { box: 'size-12', text: 'text-base' },
  [AvatarSize.Sm]: { box: 'size-11', text: 'text-sm' },
  [AvatarSize.Xl]: { box: 'size-28', text: 'text-3xl' },
  [AvatarSize.Xs]: { box: 'size-9.5', text: 'text-xs' },
  [AvatarSize.Xxs]: { box: 'size-7', text: 'text-[0.625rem]' },
} as const satisfies Record<AvatarSize, { readonly box: string; readonly text: string }>;

const SvgPathPattern = /^[^?#]*\.svg(?:[?#]|$)/i;

/**
 * Detects whether a source is an SVG.
 *
 * A browser can report a `naturalWidth` of 0 for an SVG with no intrinsic size, which a failed load
 * also reports, so the source is the only way to tell the two apart.
 */
const isSvgSource = (src: string): boolean =>
  src.startsWith('data:image/svg+xml') || SvgPathPattern.test(src);

interface AvatarBaseProps extends Omit<ComponentProps<'div'>, 'children'> {
  /**
   * The image's alternative text.
   *
   * The avatar is decorative by context, because the name beside it is text, and a non-empty value
   * would make assistive technology announce that name twice.
   */
  readonly alt?: string;
  /**
   * The responsive candidates the photo is chosen from, put on the image as its `srcSet` and
   * `sizes`.
   *
   * The `sizes` attribute has no effect on an image without `srcSet`, so the two are supplied as
   * one object.
   */
  readonly imageSizes?: { readonly sizes: string; readonly srcSet: string };
  readonly imageUrl?: null | string;
  /**
   * Whether the circle outlines itself on hover and keyboard focus.
   */
  readonly isInteractive?: boolean;
  /**
   * Whether a soft tint lies over the photo, never over the initials shown without one.
   */
  readonly isTinted?: boolean;
  /**
   * Whether the image scales up while an ancestor named `group/body` is hovered.
   */
  readonly isZoomedOnHover?: boolean;
  readonly size: `${AvatarSize}`;
}

export type AvatarProps = AvatarBaseProps &
  (
    | { readonly initials: string; readonly name?: never }
    | { readonly initials?: never; readonly name: string }
  );

/**
 * Renders a person's circular avatar from their photo, or from their initials when there is none.
 *
 * The image is a real `<img>` in a plain element rather than Radix's avatar, which renders no image
 * on the server and preloads through a script-created image. A portrait would then arrive as
 * initials and lose native lazy loading.
 *
 * The photo is visible by default, so a server render and a page without JavaScript show it. Only a
 * photo still loading when the component mounts is hidden, and it fades in once it loads.
 *
 * A photo that fails to load is replaced by the initials, one that failed before the component
 * mounted included: a browser fires an image's error event before React attaches its handler, so
 * that failure would otherwise never be seen.
 */
export const Avatar: FC<AvatarProps> = ({
  alt = '',
  className,
  imageSizes,
  imageUrl,
  initials,
  isInteractive = false,
  isTinted = false,
  isZoomedOnHover = false,
  name,
  size,
  ...props
}) => {
  const [failedSrc, setFailedSrc] = useState<string>();
  const [loadedSrc, setLoadedSrc] = useState<string>();
  const [pendingSrc, setPendingSrc] = useState<string>();
  const src = imageUrl ?? undefined;
  const isLoaded = src !== undefined && src === loadedSrc;
  const isPending = src !== undefined && src === pendingSrc && !isLoaded;
  const settleImage = useCallback(
    (image: HTMLImageElement | null) => {
      if (image === null) {
        return;
      }
      if (!image.complete) {
        setPendingSrc(src);
      } else if (image.naturalWidth > 0 || isSvgSource(image.src)) {
        setLoadedSrc(src);
      } else {
        setFailedSrc(src);
      }
    },
    [src],
  );
  return (
    <div
      {...props}
      className={cn(
        'relative flex shrink-0 rounded-full',
        AvatarSizeClasses[size].box,
        {
          'group/avatar outline-1 outline-transparent transition-colors': isInteractive,
          'hover:outline-primary in-focus-visible:outline-primary': isInteractive,
        },
        className,
      )}
      data-slot='avatar'
    >
      <div
        className={cn(
          'relative flex size-full items-center justify-center overflow-hidden rounded-full',
          'bg-surface-raised-border',
        )}
        data-testid='avatar-circle'
      >
        {src && src !== failedSrc ? (
          <>
            <img
              {...imageSizes}
              alt={alt}
              className={cn(
                'size-full object-cover object-top',
                'motion-safe:transition-[opacity,scale] motion-safe:duration-500',
                isPending ? 'opacity-0' : 'opacity-100',
                { 'group-hover/body:scale-105': isZoomedOnHover },
              )}
              data-loaded={isLoaded ? '' : undefined}
              decoding='async'
              loading='lazy'
              onError={() => setFailedSrc(src)}
              onLoad={() => setLoadedSrc(src)}
              ref={settleImage}
              src={src}
            />
            {isTinted && !isPending ? (
              <div
                aria-hidden
                className='bg-background/35 absolute inset-0'
                data-testid='avatar-tint'
              />
            ) : null}
          </>
        ) : (
          <span
            aria-hidden
            className={cn(
              'font-semibold text-muted-foreground transition-colors',
              '[text-box:trim-both_cap_alphabetic]',
              'group-hover/avatar:text-foreground in-focus-visible:text-foreground',
              AvatarSizeClasses[size].text,
              'leading-none',
            )}
          >
            {initials ?? parseInitials(name)}
          </span>
        )}
      </div>
    </div>
  );
};
