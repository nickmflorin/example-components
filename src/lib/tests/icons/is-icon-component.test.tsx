import type { FC } from 'react';
import { createPortal } from 'react-dom';

import { Bookmark } from 'lucide-react';
import { describe, expect, it } from 'vitest';

import type { IconSource } from '../../icons/types';

import { isIconComponent } from '../../icons/types';

const PlainMark: FC = () => <svg />;

const host = document.createElement('div');

describe('isIconComponent', () => {
  it.each<[string, IconSource]>([
    ['a plain function component', PlainMark],
    ['a Lucide icon, which is a forwardRef object rather than a function', Bookmark],
  ])('reads %s as the component the slot has to render itself', (_case, icon) => {
    expect(isIconComponent(icon)).toBe(true);
  });

  it.each<[string, IconSource]>([
    ['an element', <Bookmark key='one' />],
    ['a string', 'star'],
    ['a number', 12],
    ['null', null],
    ['a list of nodes', [<Bookmark key='one' />, <Bookmark key='two' />]],
    ['nothing at all', undefined],
    ['a portal, which is an object no element check recognizes', createPortal(<Bookmark />, host)],
    ['a promise, which React 19 admits as a node', Promise.resolve(<Bookmark />)],
  ])('reads %s as output the slot renders as it already is', (_case, icon) => {
    expect(isIconComponent(icon)).toBe(false);
  });
});
