import type { DestinationKey, DestinationType } from './types';

const describeType = (type: DestinationType | undefined): string =>
  type === undefined ? 'a recognized destination' : `a '${type}' destination`;

const describeKeys = (keys: readonly DestinationKey[]): string =>
  keys.map(key => `'${key}'`).join(', ');

export interface DestinationErrorOptions extends ErrorOptions {}

/**
 * An {@link Error} that is thrown when a value cannot be resolved to a single destination key.
 */
export abstract class DestinationError extends Error {
  /**
   * The value that was rejected, in whatever form it arrived.
   */
  public readonly value: unknown;

  constructor(message: string, value: unknown, options?: DestinationErrorOptions) {
    super(message, options);
    this.value = value;
  }
}

export interface InvalidDestinationErrorOptions extends DestinationErrorOptions {
  /**
   * The destination type the value was checked against, absent when it was checked against every
   * key.
   */
  readonly destinationType?: DestinationType;
}

/**
 * Thrown when a value does not take any of the keys the destination type it was checked against
 * stands for.
 */
export class InvalidDestinationError extends DestinationError {
  /**
   * The destination type the value was checked against, undefined when it was checked against every
   * key.
   */
  public readonly destinationType: DestinationType | undefined;

  constructor(value: unknown, options?: InvalidDestinationErrorOptions) {
    super(
      `Expected ${describeType(options?.destinationType)}, received '${String(value)}'.`,
      value,
      options,
    );
    this.name = 'InvalidDestinationError';
    this.destinationType = options?.destinationType;
  }
}

/**
 * Thrown when a value takes more than one of the keys, which the patterns are written to rule out.
 */
export class AmbiguousDestinationError extends DestinationError {
  /**
   * The keys whose patterns the value matched, in the order the module declares them.
   */
  public readonly keys: readonly DestinationKey[];

  constructor(value: unknown, keys: readonly DestinationKey[], options?: DestinationErrorOptions) {
    super(
      `Expected '${String(value)}' to take one destination key, received ${describeKeys(keys)}.`,
      value,
      options,
    );
    this.name = 'AmbiguousDestinationError';
    this.keys = keys;
  }
}
