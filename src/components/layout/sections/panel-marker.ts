import type { JSXElementConstructor, ReactElement } from 'react';

const PanelMarker = Symbol.for('example-components/panel');

/**
 * Marks a component as standing as a section's region in place of a {@link Panel}.
 */
export const markPanel = (component: JSXElementConstructor<never>): void => {
  Object.defineProperty(component, PanelMarker, { value: true });
};

/**
 * Reports whether a component type was marked as a section's region with {@link markPanel}.
 *
 * A component wrapped in `memo`, `forwardRef` or `lazy` is an object rather than a function, so a
 * marked one of those is recognized too.
 */
export const isPanelComponent = (type: ReactElement['type']): boolean =>
  (typeof type === 'function' || typeof type === 'object') &&
  Reflect.get(type, PanelMarker) === true;
