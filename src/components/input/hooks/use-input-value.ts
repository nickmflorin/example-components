import { useCallback, useEffect, useMemo, useState } from 'react';

import { logger } from '@/logger';

/**
 * Defines the primitive values an input managed by the {@link useInputValue} hook can have.
 *
 * The type does not include `undefined`, because `undefined` marks an input whose value the caller
 * does not control rather than an input whose value is `undefined`. A null value is the explicit
 * "no value" state, as in an optional select element with nothing selected.
 */
export type InputValuePrimitive = boolean | null | number | string;

/**
 * Defines the values an input managed by the {@link useInputValue} hook can have: an
 * {@link InputValuePrimitive}, or an array of strings for multi-select inputs.
 *
 * A multi-select input uses an empty array rather than null for "no value", because an empty array
 * is a natural representation of "no values selected".
 */
export type InputValue = InputValuePrimitive | readonly string[];

type ComparableInputValue<T extends InputValue> = [T] extends [readonly string[]] ? T : null | T;

type InputValuesEqual = <T extends InputValue>(
  a: T | undefined,
  b: ComparableInputValue<T> | NoInfer<T> | undefined,
) => boolean;

/**
 * Returns whether two consistently typed input values are equal, comparing arrays of strings item
 * by item.
 *
 * @example
 * ```ts
 * inputValuesEqual('a', 'a'); // true
 * inputValuesEqual('a', 'b'); // false
 * inputValuesEqual(null, null); // true
 * inputValuesEqual(['a'], ['a', 'b']); // false
 * inputValuesEqual(['a', 'b'], ['a', 'b']); // true
 * inputValuesEqual(['b', 'a'], ['a', 'b']); // false
 *
 * // Will not compile
 * inputValuesEqual('a', ['a']); // false
 * inputValuesEqual(['a'], null); // false
 * ```
 */
const inputValuesEqual: InputValuesEqual = (
  a: InputValue | undefined,
  b: InputValue | undefined,
): boolean =>
  Array.isArray(a) && Array.isArray(b)
    ? a.length === b.length && a.every((item, index) => item === b[index])
    : a === b;

interface OptimisticInputValue<T extends InputValue> {
  /**
   * The controlled (consumer provided) {@link InputValue} that was current when the optimistic
   * value was set.
   *
   * Keeping it in state lets the optimistic value retire when the consumer's controlled value moves
   * away from it, without an effect.
   */
  readonly over: T;
  /**
   * The value the caller set in state, which stands in for the controlled value until the caller
   * answers with a value of their own.
   */
  readonly value: T;
}

export interface UseInputValueParams<T extends InputValue> {
  /**
   * The value the input starts on while uncontrolled, which is ignored once
   * {@link UseInputValueParams.value} is passed.
   *
   * The hook requires it rather than defaulting it, because it cannot invent an empty value for an
   * arbitrary {@link InputValue}: what counts as empty belongs to the caller, and is null for a
   * clearable select where it is the empty string for a text input.
   *
   * @example
   * ```tsx
   * interface SelectInputProps extends Omit<SelectProps, 'value' | 'onChange'> {
   *   readonly defaultValue?: string | null;
   * }
   *
   * const SelectInput: FC<SelectInputProps> = ({ defaultValue, ...props }) => {
   *   const [value, setValue] = useInputValue({ defaultValue: defaultValue ?? null });
   * })
   * ```
   */
  readonly defaultValue: T;
  /**
   * Whether a controlled input shows a value the moment it is set, rather than waiting for the
   * caller to reflect that value back through {@link UseInputValueParams.value}.
   *
   * An uncontrolled input ignores this, since it already holds whatever it was last set to.
   *
   * @default false
   */
  readonly isOptimistic?: boolean;
  /**
   * A callback invoked with the value that was just set, controlled or not, and whether or not the
   * caller goes on to reflect that value back.
   */
  readonly onChange?: (value: T) => void;
  /**
   * The {@link InputValue} the caller imposes on the input, which makes the input controlled.
   * Omitted, the input manages its value internally.
   *
   * Absence is `undefined` and nothing else: a null is a controlled input whose value is null,
   * which is why {@link InputValue} admits no undefined of its own.
   */
  readonly value?: T;
}

/**
 * Pairs the value an input managed by {@link useInputValue} should render with a setter for it, in
 * the shape {@link useState} returns.
 *
 * The setter takes a value alone, where React's takes a value or an updater function, because an
 * updater could only resolve against the value this render already resolved, and
 * {@link UseInputValueParams.onChange} and the optimistic value both need a settled value
 * synchronously.
 */
export type InputValueTuple<T extends InputValue> = readonly [
  value: T,
  setValue: (value: T) => void,
];

/**
 * Defines the two overloads of {@link useInputValue}, which are designed not to compile for a value
 * type that is a union of an array and null.
 */
interface UseInputValue {
  <T extends InputValuePrimitive>(params: UseInputValueParams<T>): InputValueTuple<T>;
  <T extends readonly string[]>(params: UseInputValueParams<T>): InputValueTuple<T>;
}
export const useInputValue: UseInputValue = <T extends InputValue>({
  defaultValue,
  isOptimistic = false,
  onChange,
  value,
}: UseInputValueParams<T>): InputValueTuple<T> => {
  const [internalValue, setInternalValue] = useState<T>(defaultValue);
  const [optimistic, setOptimistic] = useState<null | OptimisticInputValue<T>>(null);
  const [previousValue, setPreviousValue] = useState<T | undefined>(value);

  const isControlled = value !== undefined;

  /* eslint-disable-next-line react/hook-use-state -- This state value needs no setter because it
     only captures the initial controlled state, which is never modified. A ref would imply
     mutability, while this pattern ensures immutability. */
  const [wasInitiallyControlled] = useState(isControlled);

  useEffect(() => {
    if (isControlled !== wasInitiallyControlled) {
      const transition = isControlled ? 'uncontrolled to controlled' : 'controlled to uncontrolled';
      logger.warn(
        `An input managed by useInputValue changed from ${transition}. Decide between passing a ` +
          'value and omitting it for the lifetime of the input.',
      );
    }
  }, [isControlled, wasInitiallyControlled]);

  const hasValueMoved = !inputValuesEqual(previousValue, value);
  if (hasValueMoved) {
    setPreviousValue(value);
    if (optimistic !== null) {
      setOptimistic(null);
    }
  }

  const setValue = useCallback(
    (newValue: T) => {
      if (value === undefined) {
        setInternalValue(newValue);
      } else if (isOptimistic) {
        setOptimistic({ over: value, value: newValue });
      }
      onChange?.(newValue);
    },
    [isOptimistic, onChange, value, setInternalValue, setOptimistic],
  );

  const resolvedValue =
    value === undefined
      ? internalValue
      : hasValueMoved || optimistic === null || !inputValuesEqual(optimistic.over, value)
        ? value
        : optimistic.value;
  return useMemo(() => [resolvedValue, setValue], [resolvedValue, setValue]);
};
