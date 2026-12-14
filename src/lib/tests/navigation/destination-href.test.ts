import { describe, expect, it } from 'vitest';

import type { DestinationParts } from '../../navigation/types';

import { destinationHref } from '../../navigation/href';

describe('destinationHref', () => {
  it.each<[string, DestinationParts | string, string]>([
    ['a string', '/library?tab=saved', '/library?tab=saved'],
    [
      'every part',
      { hash: 'top', pathname: '/library', search: 'tab=saved' },
      '/library?tab=saved#top',
    ],
    [
      'parts already led by their markers',
      { hash: '#top', pathname: '/library', search: '?tab=saved' },
      '/library?tab=saved#top',
    ],
    ['a query with no pathname', { search: '?topic=leadership' }, '?topic=leadership'],
    ['a fragment with no pathname', { hash: 'top' }, '#top'],
    [
      'parts holding only their markers',
      { hash: '#', pathname: '/library', search: '?' },
      '/library',
    ],
    ['empty parts', { hash: '', search: '' }, ''],
    ['no parts at all', {}, ''],
  ])('writes %s as its href', (_label, destination, href) => {
    expect(destinationHref(destination)).toBe(href);
  });
});
