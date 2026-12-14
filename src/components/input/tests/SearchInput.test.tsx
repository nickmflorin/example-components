import { createRef } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { clearSearchInput, SearchInput } from '../text/SearchInput';

describe('SearchInput', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders a search-typed input inside an input group with the Search icon', () => {
    const { container } = render(<SearchInput placeholder='Search' />);

    const input = screen.getByPlaceholderText('Search');
    expect(input).toHaveAttribute('type', 'search');
    expect(input).toHaveAttribute('data-slot', 'input-group-control');
    expect(container.querySelector('[data-slot="input-group-addon"] svg')).not.toBeNull();
    expect(container.querySelector('svg.animate-spin')).toBeNull();
  });

  it('carries the search-type defaults from the shared Input', () => {
    render(<SearchInput placeholder='Search' />);

    const input = screen.getByPlaceholderText('Search');
    expect(input).toHaveAttribute('spellcheck', 'false');
    expect(input).toHaveAttribute('autocorrect', 'off');
    expect(input).toHaveAttribute('autocapitalize', 'none');
    expect(input).toHaveAttribute('data-gramm', 'false');
  });

  it('lets a caller override a search-type default', () => {
    render(<SearchInput placeholder='Search' spellCheck />);

    expect(screen.getByPlaceholderText('Search')).toHaveAttribute('spellcheck', 'true');
  });

  it('swaps the icon for a spinner while loading', () => {
    const { container } = render(<SearchInput isLoading placeholder='Search' />);

    expect(container.querySelector('svg.animate-spin')).not.toBeNull();
  });

  it('reports the input busy to assistive tech only while loading', () => {
    const { rerender } = render(<SearchInput placeholder='Search' />);
    expect(screen.getByPlaceholderText('Search')).not.toHaveAttribute('aria-busy');

    rerender(<SearchInput isLoading placeholder='Search' />);
    expect(screen.getByPlaceholderText('Search')).toHaveAttribute('aria-busy', 'true');
  });

  it('renders a custom icon and loading icon', () => {
    const Custom = () => <svg data-testid='custom-icon' />;
    const CustomLoader = () => <svg data-testid='custom-loader' />;
    const { rerender } = render(<SearchInput icon={Custom} loadingIcon={CustomLoader} />);
    expect(screen.getByTestId('custom-icon')).toBeInTheDocument();

    rerender(<SearchInput icon={Custom} isLoading loadingIcon={CustomLoader} />);
    expect(screen.getByTestId('custom-loader')).toBeInTheDocument();
  });

  it('routes className to the group and inputClassName to the input', () => {
    render(<SearchInput className='mb-8' inputClassName='h-12' placeholder='Search' />);

    const group = screen.getAllByRole('group')[0];
    expect(screen.getByPlaceholderText('Search').className).toContain('h-12');
    expect(group).toHaveAttribute('data-slot', 'input-group');
    expect(group.className).toContain('mb-8');
  });

  it('sizes the group and its input from size, never the DOM size attribute', () => {
    render(<SearchInput placeholder='Search' size='sm' />);
    expect(screen.getAllByRole('group').at(0)).toHaveClass('h-control-sm');
    expect(screen.getByPlaceholderText('Search')).toHaveClass('h-control-sm');
    expect(screen.getByPlaceholderText('Search')).not.toHaveAttribute('size');
  });

  it('fires onChange synchronously on every keystroke', () => {
    const onChange = vi.fn();
    render(<SearchInput onChange={onChange} placeholder='Search' />);
    const input = screen.getByPlaceholderText('Search');

    fireEvent.change(input, { target: { value: 'j' } });
    fireEvent.change(input, { target: { value: 'ja' } });

    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('coalesces keystrokes into one onDebouncedChange with the settled value', () => {
    const onDebouncedChange = vi.fn();
    render(<SearchInput onDebouncedChange={onDebouncedChange} placeholder='Search' />);
    const input = screen.getByPlaceholderText('Search');

    fireEvent.change(input, { target: { value: 'j' } });
    fireEvent.change(input, { target: { value: 'ja' } });
    vi.advanceTimersByTime(150);
    expect(onDebouncedChange).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: 'jane' } });
    vi.advanceTimersByTime(300);

    expect(onDebouncedChange).toHaveBeenCalledTimes(1);
    expect(onDebouncedChange).toHaveBeenCalledWith('jane');
  });

  it('honors a custom debounceMs', () => {
    const onDebouncedChange = vi.fn();
    render(
      <SearchInput debounceMs={100} onDebouncedChange={onDebouncedChange} placeholder='Search' />,
    );

    fireEvent.change(screen.getByPlaceholderText('Search'), { target: { value: 'jane' } });
    vi.advanceTimersByTime(100);

    expect(onDebouncedChange).toHaveBeenCalledWith('jane');
  });

  it('tolerates typing with no onDebouncedChange handler', () => {
    render(<SearchInput placeholder='Search' />);

    fireEvent.change(screen.getByPlaceholderText('Search'), { target: { value: 'jane' } });
    expect(() => vi.advanceTimersByTime(300)).not.toThrow();
  });

  it('cancels the pending debounced fire when the surrounding form submits', () => {
    const onDebouncedChange = vi.fn();
    render(
      <form aria-label='Filters'>
        <SearchInput onDebouncedChange={onDebouncedChange} placeholder='Search' />
      </form>,
    );

    fireEvent.change(screen.getByPlaceholderText('Search'), { target: { value: 'ja' } });
    fireEvent.submit(screen.getByRole('form', { name: 'Filters' }));
    vi.advanceTimersByTime(600);

    expect(onDebouncedChange).not.toHaveBeenCalled();
  });

  it('cancels the pending debounced fire on unmount', () => {
    const onDebouncedChange = vi.fn();
    const { unmount } = render(
      <SearchInput onDebouncedChange={onDebouncedChange} placeholder='Search' />,
    );

    fireEvent.change(screen.getByPlaceholderText('Search'), { target: { value: 'ja' } });
    unmount();
    vi.advanceTimersByTime(600);

    expect(onDebouncedChange).not.toHaveBeenCalled();
  });

  it('hides the clear button until the input holds text', () => {
    render(<SearchInput placeholder='Search' />);

    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
    fireEvent.change(screen.getByPlaceholderText('Search'), { target: { value: 'ja' } });
    expect(screen.getByRole('button', { name: 'Clear search' })).toBeInTheDocument();
  });

  it('shows the clear button when mounted with a defaultValue', () => {
    render(<SearchInput defaultValue='jane' placeholder='Search' />);

    expect(screen.getByRole('button', { name: 'Clear search' })).toBeInTheDocument();
  });

  it('derives clear button visibility from a controlled value', () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <SearchInput onChange={onChange} placeholder='Search' value='jane' />,
    );
    expect(screen.getByRole('button', { name: 'Clear search' })).toBeInTheDocument();

    rerender(<SearchInput onChange={onChange} placeholder='Search' value='' />);
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
  });

  it('honors a custom clearLabel', () => {
    render(<SearchInput clearLabel='Reset' defaultValue='jane' placeholder='Search' />);

    expect(screen.getByRole('button', { name: 'Reset' })).toBeInTheDocument();
  });

  it('empties the input, fires both change paths and refocuses on clear press', () => {
    const onChange = vi.fn();
    const onDebouncedChange = vi.fn();
    render(
      <SearchInput
        onChange={onChange}
        onDebouncedChange={onDebouncedChange}
        placeholder='Search'
      />,
    );
    const input = screen.getByPlaceholderText('Search');

    fireEvent.change(input, { target: { value: 'jane' } });
    vi.advanceTimersByTime(300);
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));

    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onDebouncedChange).toHaveBeenLastCalledWith('');
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
  });

  it('clearSearchInput guards a null input without touching the debounce', () => {
    /* Unreachable through the rendered component: the button mounts beside the input. */
    const flush = vi.fn();
    expect(() => clearSearchInput(null, flush)).not.toThrow();
    expect(flush).not.toHaveBeenCalled();
  });

  it('clears via direct assignment when the native value setter is unavailable', () => {
    render(<SearchInput defaultValue='jane' placeholder='Search' />);
    const original = Object.getOwnPropertyDescriptor.bind(Object);
    const spy = vi
      .spyOn(Object, 'getOwnPropertyDescriptor')
      .mockImplementation((target, prop) =>
        target === HTMLInputElement.prototype && prop === 'value'
          ? undefined
          : original(target, prop),
      );

    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));

    spy.mockRestore();
    expect(screen.getByPlaceholderText('Search')).toHaveValue('');
  });

  it('forwards an object ref to the underlying input element', () => {
    const ref = createRef<HTMLInputElement>();
    render(<SearchInput placeholder='Search' ref={ref} />);

    expect(ref.current).toBe(screen.getByPlaceholderText('Search'));
  });

  it('calls a function ref with the underlying input element', () => {
    const ref = vi.fn();
    render(<SearchInput placeholder='Search' ref={ref} />);

    expect(ref).toHaveBeenCalledWith(screen.getByPlaceholderText('Search'));
  });

  it('keeps a function ref attached across re-renders', () => {
    const ref = vi.fn();
    const { rerender } = render(<SearchInput placeholder='Search' ref={ref} />);
    const callsAfterMount = ref.mock.calls.length;

    rerender(<SearchInput isLoading placeholder='Search' ref={ref} />);

    expect(ref).toHaveBeenCalledTimes(callsAfterMount);
  });
});
