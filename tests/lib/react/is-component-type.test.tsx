import { Component, lazy, memo } from 'react';

import { describe, expect, it } from 'vitest';

import { isComponentType } from '@/lib/react/is-component-type';

const FunctionComponent = () => null;

class ClassComponent extends Component {
  public render() {
    return null;
  }
}

describe('isComponentType', () => {
  it.each<[string, unknown]>([
    ['a function component', FunctionComponent],
    ['a class component', ClassComponent],
    ['a memo component', memo(FunctionComponent)],
    [
      'a forward-ref component type',
      { $$typeof: Symbol.for('react.forward_ref'), render: () => null },
    ],
    ['a lazy component', lazy(async () => ({ default: FunctionComponent }))],
  ])('accepts %s', (_label, value) => {
    expect(isComponentType(value)).toBe(true);
  });

  it.each<[string, unknown]>([
    ['a string tag', 'div'],
    ['a rendered element', <FunctionComponent key='element' />],
    ['null', null],
    ['undefined', undefined],
    ['a plain object', {}],
    ['an object with an unrelated $$typeof', { $$typeof: Symbol.for('react.portal') }],
  ])('rejects %s', (_label, value) => {
    expect(isComponentType(value)).toBe(false);
  });
});
