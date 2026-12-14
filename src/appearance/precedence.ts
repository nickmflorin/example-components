import { cn } from '../lib/class-names';
import { logger } from '../logger/logger';

/**
 * Defines the overrides already reported, each keyed by the component, the dropped class and the
 * classes that beat it, so a re-render repeating an override reports nothing.
 */
const ReportedOverrides = new Set<string>();

/**
 * Splits an axis's classes into the default a caller's `className` overrides and the explicit value
 * that overrides it.
 */
export const axisClasses = <V extends string>(
  record: Readonly<Record<V, string>>,
  value: undefined | V,
  fallback: V,
): { readonly after: null | string; readonly before: null | string } =>
  value === undefined
    ? { after: null, before: record[fallback] }
    : { after: record[value], before: null };

/**
 * Defines one axis as `mergeAxes` resolves it: the record its classes come from, the value the
 * caller passed, and the default that applies when it passed none.
 */
export interface AxisInput<V extends string> {
  readonly fallback: V;
  readonly record: Readonly<Record<V, string>>;
  readonly value: undefined | V;
}

/**
 * Reports each of the caller's classes that an axis's explicit classes remove from the merge.
 */
const reportOverrides = (
  component: string,
  className: string,
  axis: string,
  classes: string,
): void => {
  const kept = new Set(cn(className, classes).split(' '));
  const droppedClasses = cn(className)
    .split(' ')
    .filter(callerClass => callerClass !== '' && !kept.has(callerClass));
  for (const dropped of droppedClasses) {
    const key = [component, dropped, classes].join('|');
    if (!ReportedOverrides.has(key)) {
      ReportedOverrides.add(key);
      logger.warn(
        `<${component}> dropped "${dropped}" from className: the ${axis} prop sets "${classes}".`,
      );
    }
  }
};

/**
 * Merges a component's axis classes around the caller's `className` under the precedence rule, and
 * reports through `logger` each caller class the merge dropped, once per component, class and
 * winning value.
 */
export const mergeAxes = (
  component: string,
  className: string | undefined,
  axes: Readonly<Record<string, AxisInput<string>>>,
): string => {
  const resolved = Object.entries(axes).map(([axis, { fallback, record, value }]) => ({
    axis,
    ...axisClasses(record, value, fallback),
  }));
  if (className !== undefined) {
    for (const { after, axis } of resolved) {
      if (after !== null) {
        reportOverrides(component, className, axis, after);
      }
    }
  }
  return cn(
    resolved.map(({ before }) => before),
    className,
    resolved.map(({ after }) => after),
  );
};
