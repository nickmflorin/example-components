import type { ComponentProps, ComponentType, FC, SVGProps } from 'react';
import { useEffect, useRef, useState } from 'react';

import { LoaderCircle, Search, X } from 'lucide-react';
import { useComposedRefs } from 'radix-ui/internal';
import { useDebouncedCallback } from 'use-debounce';

import type { InputGroupProps } from '../group/InputGroup';

import { InputGroup } from '../group/InputGroup';
import { InputGroupAddon } from '../group/InputGroupAddon';
import { InputGroupButton } from '../group/InputGroupButton';
import { InputGroupInput } from '../group/InputGroupInput';

/**
 * Defines the default {@link SearchInputProps.debounceMs}: long enough to coalesce a typing burst,
 * short enough that results feel live.
 */
export const DefaultSearchDebounceMs = 300;

/**
 * Defines an adornment icon slot: any component accepting SVG props, which every `lucide-react`
 * icon satisfies (`icon={Search}`).
 */
export type SearchInputIcon = ComponentType<SVGProps<SVGSVGElement>>;

const hasTextValue = (value: ComponentProps<'input'>['value']): boolean =>
  value !== undefined && String(value).length > 0;

/**
 * Empties an input through the native `value` setter, then re-dispatches the `input` event.
 *
 * React's value tracker intercepts direct `input.value` writes and would treat the following event
 * as a duplicate, swallowing `onChange`. The prototype setter bypasses the tracker, so the clear
 * flows through the component's ordinary change path, controlled or uncontrolled alike.
 */
const clearNatively = (input: HTMLInputElement): void => {
  const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
  if (setValue) {
    setValue.call(input, '');
  } else {
    input.value = '';
  }
  input.dispatchEvent(new Event('input', { bubbles: true }));
};

/**
 * Handles a press of the clear button by emptying the input and returning focus to it.
 *
 * The null guard is unreachable through the rendered component today, because the clear button only
 * mounts beside the input, so the handler is exported to test the guard directly. The guard stays
 * as a runtime check against future structural drift rather than a compile-time coercion.
 */
export const clearSearchInput = (
  input: HTMLInputElement | null,
  flushDebounced: () => void,
): void => {
  if (!input) {
    return;
  }
  clearNatively(input);
  flushDebounced();
  input.focus();
};

export interface SearchInputProps
  extends Omit<ComponentProps<'input'>, 'size'>, Pick<InputGroupProps, 'size'> {
  /**
   * The classes for the surrounding {@link InputGroup}, the bordered element a caller reads as "the
   * input". Every other input-targeted prop lands on the inner input element.
   */
  readonly className?: string;
  /**
   * The accessible name for the clear button.
   *
   * @default 'Clear search'
   */
  readonly clearLabel?: string;
  /**
   * The debounce window between the last keystroke and {@link onDebouncedChange}, in milliseconds.
   *
   * @default 300
   */
  readonly debounceMs?: number;
  /**
   * The leading icon, rendered in the group's inline-start addon.
   *
   * @default Search
   */
  readonly icon?: SearchInputIcon;
  /**
   * Styles the inner input element itself.
   */
  readonly inputClassName?: string;
  /**
   * Whether results for the current text are loading.
   *
   * @default false
   */
  readonly isLoading?: boolean;
  /**
   * The icon shown in place of {@link icon} while {@link isLoading} is true, which spins.
   *
   * @default LoaderCircle
   */
  readonly loadingIcon?: SearchInputIcon;
  /**
   * A callback invoked once per settled value, {@link debounceMs} after the last keystroke. A
   * submit of the surrounding form cancels the pending call.
   */
  readonly onDebouncedChange?: (value: string) => void;
}

export const SearchInput: FC<SearchInputProps> = ({
  className,
  clearLabel = 'Clear search',
  debounceMs = DefaultSearchDebounceMs,
  icon: Icon = Search,
  inputClassName,
  isLoading = false,
  loadingIcon: LoadingIcon = LoaderCircle,
  onChange,
  onDebouncedChange,
  ref,
  size,
  ...props
}) => {
  const innerRef = useRef<HTMLInputElement | null>(null);
  const composedRef = useComposedRefs(innerRef, ref);
  const [hasTypedText, setHasTypedText] = useState(() => hasTextValue(props.defaultValue));

  const showClearButton = props.value === undefined ? hasTypedText : hasTextValue(props.value);

  const debouncedChange = useDebouncedCallback((value: string) => {
    onDebouncedChange?.(value);
  }, debounceMs);

  useEffect(() => {
    const form = innerRef.current?.form;
    if (!form) {
      return undefined;
    }
    const cancel = (): void => debouncedChange.cancel();
    form.addEventListener('submit', cancel);
    return () => form.removeEventListener('submit', cancel);
  }, [debouncedChange]);
  return (
    <InputGroup className={className} size={size}>
      <InputGroupAddon>
        {isLoading ? <LoadingIcon aria-hidden className='animate-spin' /> : <Icon aria-hidden />}
      </InputGroupAddon>
      <InputGroupInput
        type='search'
        {...props}
        aria-busy={isLoading || undefined}
        className={inputClassName}
        onChange={event => {
          setHasTypedText(event.currentTarget.value.length > 0);
          onChange?.(event);
          debouncedChange(event.currentTarget.value);
        }}
        ref={composedRef}
      />
      {showClearButton ? (
        <InputGroupAddon align='inline-end'>
          <InputGroupButton
            aria-label={clearLabel}
            onClick={() => clearSearchInput(innerRef.current, () => debouncedChange.flush())}
            size='icon-xs'
          >
            <X aria-hidden />
          </InputGroupButton>
        </InputGroupAddon>
      ) : null}
    </InputGroup>
  );
};
