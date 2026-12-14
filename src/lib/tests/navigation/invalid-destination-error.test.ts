import { describe, expect, it } from 'vitest';

import type { DestinationType } from '../../navigation/types';

import { InvalidDestinationError } from '../../navigation/errors';

describe('InvalidDestinationError', () => {
  it('carries the class name, which a stack trace prints in place of Error', () => {
    expect(new InvalidDestinationError('history').name).toBe('InvalidDestinationError');
  });

  it('is an Error, so a catch narrowing on one still sees it', () => {
    expect(new InvalidDestinationError('history')).toBeInstanceOf(Error);
  });

  it.each<[string, unknown, string]>([
    ['a string', 'history', "Expected a recognized destination, received 'history'."],
    ['null', null, "Expected a recognized destination, received 'null'."],
    ['undefined', undefined, "Expected a recognized destination, received 'undefined'."],
    ['a number', 42, "Expected a recognized destination, received '42'."],
    ['an object', {}, "Expected a recognized destination, received '[object Object]'."],
    ['an empty string', '', "Expected a recognized destination, received ''."],
  ])('reports %s in its message', (_label, value, message) => {
    expect(new InvalidDestinationError(value).message).toBe(message);
  });

  it.each<[DestinationType, string]>([
    ['internal', "Expected a 'internal' destination, received 'history'."],
    ['external', "Expected a 'external' destination, received 'history'."],
    ['absolute-path', "Expected a 'absolute-path' destination, received 'history'."],
  ])('names the type %s in its message', (destinationType, message) => {
    expect(new InvalidDestinationError('history', { destinationType }).message).toBe(message);
  });

  it('keeps the type it was constructed with', () => {
    expect(
      new InvalidDestinationError('history', { destinationType: 'internal' }).destinationType,
    ).toBe('internal');
  });

  it('leaves the type undefined where none was given', () => {
    expect(new InvalidDestinationError('history').destinationType).toBeUndefined();
  });

  it('keeps the rejected value in whatever form it arrived', () => {
    const value = { next: '/history' };
    expect(new InvalidDestinationError(value).value).toBe(value);
  });

  it('forwards a cause, so the failure beneath it survives the rethrow', () => {
    const cause = new Error('the router refused the destination');
    expect(new InvalidDestinationError('history', { cause }).cause).toBe(cause);
  });
});
