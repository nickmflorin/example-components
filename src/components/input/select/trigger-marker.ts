import type { JSXElementConstructor, ReactElement } from 'react';

const SelectTriggerMarker = Symbol.for('example-components/select-trigger');

/**
 * Defines what a component marked by {@link markSelectTrigger} declares about the trigger it
 * renders.
 */
export interface SelectTriggerMark {
  readonly hasSearchInput: boolean;
}

/**
 * Defines what {@link markSelectTrigger} records about a marked component.
 */
export interface MarkSelectTriggerOptions {
  /**
   * A search input rendered by the marked trigger itself.
   *
   * @default false
   */
  readonly hasSearchInput?: boolean;
}

/**
 * Marks a component as one that renders its own select trigger.
 */
export const markSelectTrigger = (
  component: JSXElementConstructor<never>,
  options?: MarkSelectTriggerOptions,
): void => {
  Object.defineProperty(component, SelectTriggerMarker, {
    value: options?.hasSearchInput ?? false,
  });
};

/**
 * Reads the mark {@link markSelectTrigger} set on a component type, or `null` where it set none.
 */
export const selectTriggerMarkOf = (type: ReactElement['type']): null | SelectTriggerMark => {
  if (typeof type === 'string') {
    return null;
  }
  const hasSearchInput: unknown = Reflect.get(type, SelectTriggerMarker);
  return typeof hasSearchInput === 'boolean' ? { hasSearchInput } : null;
};
