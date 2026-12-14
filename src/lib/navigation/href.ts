import type { DestinationParts } from './types';

const markedPart = (marker: '#' | '?', part?: string): string => {
  const bare = part?.startsWith(marker) ? part.slice(1) : (part ?? '');
  return bare === '' ? '' : `${marker}${bare}`;
};

/**
 * Resolves a destination to the string it makes as an `href`.
 *
 * A destination with no pathname makes a relative href such as `?topic=leadership`, which the
 * browser resolves against the current URL. A router gives a location object with no pathname the
 * same resolution, so a plain anchor and a routed link reach the same place.
 */
export const destinationHref = (destination: DestinationParts | string): string => {
  if (typeof destination === 'string') {
    return destination;
  }
  const { hash, pathname = '', search } = destination;
  return `${pathname}${markedPart('?', search)}${markedPart('#', hash)}`;
};
