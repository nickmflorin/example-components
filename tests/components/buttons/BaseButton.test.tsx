import type { ComponentProps } from 'react';

import { createEvent, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { BaseButtonProps } from '../../../src/components/buttons/BaseButton';

import { BaseButton } from '../../../src/components/buttons/BaseButton';

describe('BaseButton', () => {
  it('sets its label in text-sm, with no font-medium', () => {
    render(<BaseButton>Save</BaseButton>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveClass('text-sm');
    expect(button).not.toHaveClass('font-medium');
  });

  it('opts out of the browser outline with an empty data-focus-ring', () => {
    render(<BaseButton>Save</BaseButton>);
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('data-focus-ring', '');
  });

  it('carries the fixed default ring color, never a role ring color', () => {
    render(<BaseButton>Save</BaseButton>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveClass('focus-visible:ring-ring/50');
    expect(button.className).not.toContain('--role-ring');
  });

  it('keeps data-focus-ring and data-loading its own when a caller passes values for them', () => {
    render(
      <BaseButton data-focus-ring='caller' data-loading='true'>
        Save
      </BaseButton>,
    );
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveAttribute('data-focus-ring', '');
    expect(button).not.toHaveAttribute('data-loading');
  });

  it.each<[string, BaseButtonProps['data-disabled']]>([
    ['an empty string', ''],
    ["'true'", 'true'],
    ['true', true],
  ])("keeps a caller's data-disabled of %s", (_label, value) => {
    render(<BaseButton data-disabled={value}>Save</BaseButton>);
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('data-disabled', 'true');
  });

  it.each<[string, BaseButtonProps['data-disabled']]>([
    ["'false'", 'false'],
    ['false', false],
    ['undefined', undefined],
  ])("does not take a caller's data-disabled of %s", (_label, value) => {
    render(<BaseButton data-disabled={value}>Save</BaseButton>);
    expect(screen.getByRole('button', { name: 'Save' })).not.toHaveAttribute('data-disabled');
  });

  it.each<[string, ComponentProps<'button'>]>([
    ['disabled', { disabled: true }],
    ['aria-disabled true', { 'aria-disabled': true }],
    ["aria-disabled 'true'", { 'aria-disabled': 'true' }],
  ])('marks itself data-disabled when it is %s', (_label, props) => {
    render(<BaseButton {...props}>Save</BaseButton>);
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('data-disabled', 'true');
  });

  it.each<[string, ComponentProps<'button'>]>([
    ['aria-disabled false', { 'aria-disabled': false }],
    ["aria-disabled 'false'", { 'aria-disabled': 'false' }],
    ['no disabled state', {}],
  ])('is not data-disabled with %s', (_label, props) => {
    render(<BaseButton {...props}>Save</BaseButton>);
    expect(screen.getByRole('button', { name: 'Save' })).not.toHaveAttribute('data-disabled');
  });

  it('marks a loading button data-loading and aria-disabled but never data-disabled', () => {
    render(<BaseButton isLoading>Save</BaseButton>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveAttribute('data-loading', 'true');
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).not.toHaveAttribute('data-disabled');
  });

  it('carries no data-loading when it is not loading', () => {
    render(<BaseButton>Save</BaseButton>);
    expect(screen.getByRole('button', { name: 'Save' })).not.toHaveAttribute('data-loading');
  });

  it("runs a caller's onClickCapture and onClick when it is not loading", () => {
    const onClickCapture = vi.fn();
    const onClick = vi.fn();
    render(
      <BaseButton onClick={onClick} onClickCapture={onClickCapture}>
        Save
      </BaseButton>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onClickCapture).toHaveBeenCalledTimes(1);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('ignores a click while loading and prevents its default', () => {
    const onClick = vi.fn();
    render(
      <BaseButton isLoading onClick={onClick}>
        Save
      </BaseButton>,
    );
    const button = screen.getByRole('button', { name: 'Save' });
    const event = createEvent.click(button);
    fireEvent(button, event);
    expect(onClick).not.toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(true);
  });

  it("calls neither its own nor an anchor child's onClick when loading around an anchor", () => {
    const onClick = vi.fn();
    const anchorOnClick = vi.fn();
    render(
      <BaseButton asChild isLoading onClick={onClick}>
        <a href='/library' onClick={anchorOnClick}>
          Library
        </a>
      </BaseButton>,
    );
    const link = screen.getByRole('link', { name: 'Library' });
    const event = createEvent.click(link);
    fireEvent(link, event);
    expect(onClick).not.toHaveBeenCalled();
    expect(anchorOnClick).not.toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(true);
  });

  it("calls an anchor child's onClick when it is not loading", () => {
    const anchorOnClick = vi.fn();
    render(
      <BaseButton asChild>
        <a href='/library' onClick={anchorOnClick}>
          Library
        </a>
      </BaseButton>,
    );
    const link = screen.getByRole('link', { name: 'Library' });
    fireEvent(link, createEvent.click(link));
    expect(anchorOnClick).toHaveBeenCalledTimes(1);
  });
});
