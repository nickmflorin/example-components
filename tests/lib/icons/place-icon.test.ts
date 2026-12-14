import { createElement } from 'react';

import { Bookmark } from 'lucide-react';
import { describe, expect, it } from 'vitest';

import type { IconSource } from '@/lib/icons/types';
import { IconPosition } from '@/lib/icons/types';
import { placeIcon } from '@/lib/icons/util';

const PlainMark = () => createElement('svg');

const MarkElement = createElement('svg', { key: 'mark' });

const RenderingIcons: readonly [string, IconSource][] = [
  ['a plain function component', PlainMark],
  ['a Lucide icon', Bookmark],
  ['an element', MarkElement],
  ['a non-empty string', 'star'],
];

const EmptyIcons: readonly [string, IconSource | undefined][] = [
  ['undefined', undefined],
  ['null', null],
  ['false', false],
  ['an empty string', ''],
  ['a whitespace-only string', '   '],
];

describe('placeIcon', () => {
  describe.each(RenderingIcons)('given %s', (_case, icon) => {
    it.each<
      [string, `${IconPosition}`, { leading: IconSource | null; trailing: IconSource | null }]
    >([
      ['the left enum member', IconPosition.Left, { leading: icon, trailing: null }],
      ['the right enum member', IconPosition.Right, { leading: null, trailing: icon }],
      ['the plain string left', 'left', { leading: icon, trailing: null }],
      ['the plain string right', 'right', { leading: null, trailing: icon }],
    ])('places it on one side only for %s', (_position, iconPosition, sides) => {
      expect(placeIcon({ icon, iconPosition, isLoading: false })).toStrictEqual({
        isFallbackSpinnerVisible: false,
        ...sides,
      });
    });

    it.each([IconPosition.Left, IconPosition.Right])(
      'keeps it for the loading state to swap, so no fallback spinner shows, on the %s',
      iconPosition => {
        const { isFallbackSpinnerVisible } = placeIcon({ icon, iconPosition, isLoading: true });
        expect(isFallbackSpinnerVisible).toBe(false);
      },
    );
  });

  describe.each(EmptyIcons)('given %s', (_case, icon) => {
    it.each([IconPosition.Left, IconPosition.Right])(
      'places nothing on either side, on the %s, when not loading',
      iconPosition => {
        expect(placeIcon({ icon, iconPosition, isLoading: false })).toStrictEqual({
          isFallbackSpinnerVisible: false,
          leading: null,
          trailing: null,
        });
      },
    );

    it.each([IconPosition.Left, IconPosition.Right])(
      'needs the fallback spinner, on the %s, when loading, because no icon is there to swap',
      iconPosition => {
        expect(placeIcon({ icon, iconPosition, isLoading: true })).toStrictEqual({
          isFallbackSpinnerVisible: true,
          leading: null,
          trailing: null,
        });
      },
    );
  });
});
