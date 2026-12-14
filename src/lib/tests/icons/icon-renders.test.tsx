import type { FC } from 'react';

import { Bookmark } from 'lucide-react';
import { describe, expect, it } from 'vitest';

import type { IconSource } from '../../icons/types';

import { iconRenders } from '../../icons/util';

const PlainMark: FC = () => <svg />;

describe('iconRenders', () => {
  it.each<[string, IconSource]>([
    ['a plain function component', PlainMark],
    ['a Lucide icon', Bookmark],
    ['an element', <Bookmark key='one' />],
    ['a non-empty string', 'star'],
    ['the number zero, falsy but rendered', 0],
  ])('reports that %s puts something on the page', (_case, icon) => {
    expect(iconRenders(icon)).toBe(true);
  });

  it.each<[string, IconSource]>([
    ['nothing at all', undefined],
    ['null', null],
    ['false', false],
    ['an empty string', ''],
    ['a whitespace-only string', '   '],
    ['an empty list of nodes', []],
  ])('reports that %s renders nothing, so no icon is there to swap', (_case, icon) => {
    expect(iconRenders(icon)).toBe(false);
  });
});
