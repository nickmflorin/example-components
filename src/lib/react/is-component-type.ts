import type { ComponentType } from 'react';

const ExoticComponentTypes: ReadonlySet<unknown> = new Set([
  Symbol.for('react.memo'),
  Symbol.for('react.forward_ref'),
  Symbol.for('react.lazy'),
]);

/**
 * Narrows a value to a component type: a function, or an object whose `$$typeof` marks a memo,
 * forward-ref or lazy component.
 */
export const isComponentType = (value: unknown): value is ComponentType =>
  typeof value === 'function' ||
  (typeof value === 'object' &&
    value !== null &&
    ExoticComponentTypes.has(Reflect.get(value, '$$typeof')));
