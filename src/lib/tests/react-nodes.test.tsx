import type { ReactNode } from 'react';
import { Fragment } from 'react';

import { describe, expect, it } from 'vitest';

import { flattenChildren, nodeHasRenderableContent } from '../react/react-nodes';

describe('flattenChildren', () => {
  it('flattens nested fragments down to their renderable leaves', () => {
    const flattened = flattenChildren(
      <>
        {'  '}
        <>
          {0}
          <>Meet{false}</>
          {false}
        </>
      </>,
    );
    expect(flattened).toStrictEqual([0, 'Meet']);
  });
});

describe('nodeHasRenderableContent', () => {
  const emptyString = '';

  it.each<[string, ReactNode]>([
    ['an intrinsic element', <span key='element' />],
    ['a non-empty string', 'Foo'],
    ['the number zero, falsy but rendered', 0],
  ])('reports renderable content for %s', (_label, node) => {
    expect(nodeHasRenderableContent(node)).toBe(true);
  });

  it.each<[string, ReactNode]>([
    ['an empty string', ''],
    ['a whitespace-only string', '   '],
    ['null', null],
    ['undefined', undefined],
    ['false', false],
    ['true', true],
    ['an empty array', []],
    ['an array holding only null', [null]],
    ['an empty fragment', <Fragment key='empty' />],
    [
      'a fragment holding only an empty string',
      <Fragment key='blank-child'>{emptyString}</Fragment>,
    ],
    [
      'nested empty fragments',
      <Fragment key='nested'>
        {/* eslint-disable-next-line react/jsx-no-useless-fragment -- a fragment that renders
            nothing is the input under test: nested empty fragments must flatten to no leaves. */}
        <></>
      </Fragment>,
    ],
  ])('reports no renderable content for %s', (_label, node) => {
    expect(nodeHasRenderableContent(node)).toBe(false);
  });
});
