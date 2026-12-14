import type { DestinationKey, DestinationOf, DestinationType, ValidDestination } from './types';

import { AmbiguousDestinationError, InvalidDestinationError } from './errors';
import { DestinationKeyRegexes, DestinationKeys, DestinationTypes } from './types';

const keysFor = (type: DestinationType | undefined): readonly DestinationKey[] =>
  type === undefined ? DestinationKeys : DestinationTypes[type];

/**
 * Resolves the key a value takes, or null when it takes none of them.
 *
 * A null covers the values a router cannot be handed safely as well as the ones it could resolve by
 * guessing: a bare relative path, an empty string, and a lone backslash all land here.
 *
 * @param {string} value The destination to classify, branded or not.
 *
 * @throws {AmbiguousDestinationError}
 *   If the value takes more than one key, which the patterns are written to rule out.
 */
export const destinationKeyOf = (value: string): DestinationKey | null => {
  const matched = DestinationKeys.filter(key => DestinationKeyRegexes[key].test(value));
  if (matched.length > 1) {
    throw new AmbiguousDestinationError(value, matched);
  }
  return matched.at(0) ?? null;
};

/**
 * Narrows a value to the destination its type stands for, or to any of them when none is given.
 *
 * @param {unknown} value The value to test, which need not be a string.
 * @param {TType} [type]
 *   The destination type the value is tested against, covering every key when it is not supplied.
 */
export const isDestination = <TType extends DestinationType = DestinationType>(
  value: unknown,
  type?: TType,
): value is DestinationOf<TType> =>
  typeof value === 'string' && keysFor(type).some(key => DestinationKeyRegexes[key].test(value));

type DestinationAssertion = <TType extends DestinationType = DestinationType>(
  value: unknown,
  type?: TType,
) => asserts value is DestinationOf<TType>;

/**
 * Asserts that a value is the destination its type stands for.
 *
 * @param {unknown} value The value to test, which need not be a string.
 * @param {TType} [type]
 *   The destination type, {@link DestinationType}, the value is tested against. When omitted, the
 *   function evaluates every {@link DestinationType} and its return type does not narrow based on
 *   the specific {@link DestinationType}.
 *
 * @throws {InvalidDestinationError} If the value takes none of the keys the type stands for.
 */
export const assertDestination: DestinationAssertion = (value, type) => {
  if (!isDestination(value, type)) {
    throw new InvalidDestinationError(value, { destinationType: type });
  }
};

/**
 * Brands a literal against a destination type, checked at authoring time and again at runtime.
 *
 * Only a literal can be branded this way: a value the compiler knows only as `string` satisfies no
 * key, which resolves the parameter to `never`, so a value read at runtime goes through
 * {@link brandUnknownDestination} instead.
 *
 * @param {ValidDestination<TPath, TType>} value
 *   The literal to brand, which the compiler rejects unless it satisfies the type.
 * @param {TType} [type]
 *   The destination type, {@link DestinationType}, the value is tested against. When omitted, the
 *   function evaluates every {@link DestinationType} and its return type does not narrow based on
 *   the specific {@link DestinationType}.
 *
 * @example
 * brandDestination('/history/42', 'internal');
 * // => InternalDestination
 *
 * @example
 * brandDestination(params.next, 'internal');
 * // Does not compile: `params.next` is a `string`, so the parameter resolves to `never`.
 *
 * @throws {InvalidDestinationError} If the value takes none of the keys the type stands for.
 *
 * @returns {DestinationOf<TType>} The same literal, branded.
 */
export const brandDestination = <
  TPath extends string,
  TType extends DestinationType = DestinationType,
>(
  value: ValidDestination<TPath, TType>,
  type?: TType,
): DestinationOf<TType> => {
  if (!isDestination<TType>(value, type)) {
    throw new InvalidDestinationError(value, { destinationType: type });
  }
  return value;
};

/**
 * Brands a value of unknown type, where nothing is known about it until it is checked.
 *
 * Every check happens at runtime, so a destination written in the source goes through
 * {@link brandDestination} instead, where the compiler rejects it before anyone runs it.
 *
 * @param {unknown} value
 *   The value to brand, from a loader param, a form field, a stored record or a parsed payload.
 * @param {TType} [type]
 *   The destination type, {@link DestinationType}, the value is tested against. When omitted, the
 *   function evaluates every {@link DestinationType} and its return type does not narrow based on
 *   the specific {@link DestinationType}.
 *
 * @example
 * brandUnknownDestination(params.next, 'internal');
 * // => InternalDestination, or an InvalidDestinationError when the param holds something else
 *
 * @example
 * brandUnknownDestination('//cdn.example.com', 'internal');
 * // Compiles, and throws at runtime, where `brandDestination` would have caught this literal.
 *
 * @throws {InvalidDestinationError}
 *   If the value is not a string, or takes none of the keys the type stands for.
 *
 * @returns {DestinationOf<TType>} The same value, branded.
 */
export const brandUnknownDestination = <TType extends DestinationType = DestinationType>(
  value: unknown,
  type?: TType,
): DestinationOf<TType> => {
  assertDestination<TType>(value, type);
  return value;
};
