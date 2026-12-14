import type { ComponentProps, FC } from 'react';

import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { ListItemProps } from '../../../src/components/lists';
import type { MockInstance } from 'vitest';

import { ListItem, ListItemDensity, ListItemSurface } from '../../../src/components/lists';
import { logger } from '../../../src/logger/logger';

const TestListItem: FC<ComponentProps<typeof ListItem>> = props => (
  <ul>
    <ListItem {...props} />
  </ul>
);

describe('ListItem', () => {
  it('renders an li carrying its props and children by default', () => {
    render(
      <TestListItem aria-label='row' data-testid='row' id='first'>
        Content
      </TestListItem>,
    );
    expect(screen.getByRole('listitem')).toBe(screen.getByTestId('row'));
    expect(screen.getByTestId('row')).toHaveAttribute('id', 'first');
    expect(screen.getByTestId('row')).toHaveAttribute('aria-label', 'row');
    expect(screen.getByTestId('row')).toHaveTextContent('Content');
  });

  it('renders the child element instead of an li with asChild, wearing the frame classes', () => {
    render(
      <ListItem asChild className='extra'>
        <section data-testid='row' id='custom'>
          Content
        </section>
      </ListItem>,
    );
    expect(screen.getByTestId('row').tagName).toBe('SECTION');
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
    expect(screen.getByTestId('row')).toHaveAttribute('id', 'custom');
    expect(screen.getByTestId('row')).toHaveClass('extra', 'rounded-lg');
  });

  it('adds the hover treatment only when isHoverable is set', () => {
    render(
      <>
        <TestListItem data-testid='plain'>Plain</TestListItem>
        <TestListItem data-testid='hoverable' isHoverable>
          Hoverable
        </TestListItem>
      </>,
    );
    expect(screen.getByTestId('plain')).not.toHaveClass('hovered:outline-hover');
    expect(screen.getByTestId('hoverable')).toHaveClass('hovered:outline-hover');
  });

  it.each<[string, ListItemProps['surface'], string, string]>([
    [
      'the raised surface by default',
      undefined,
      'bg-surface-raised',
      'hover:bg-surface-raised-hover',
    ],
    [
      'the inset surface when asked',
      ListItemSurface.Inset,
      'bg-surface-raised-inset',
      'hover:bg-surface-raised-inset-hover',
    ],
  ])('fills a hoverable row with %s', (_label, surface, resting, hover) => {
    render(
      <TestListItem data-testid='row' isHoverable surface={surface}>
        Content
      </TestListItem>,
    );
    expect(screen.getByTestId('row')).toHaveClass(resting, hover);
  });

  it('keeps the inset hover fill off a row that is not hoverable', () => {
    render(
      <TestListItem data-testid='row' surface={ListItemSurface.Inset}>
        Content
      </TestListItem>,
    );
    expect(screen.getByTestId('row')).toHaveClass('bg-surface-raised-inset');
    expect(screen.getByTestId('row')).not.toHaveClass('hover:bg-surface-raised-inset-hover');
  });

  it('draws its focus as an inset outline rather than a ring', () => {
    render(<TestListItem data-testid='row'>Content</TestListItem>);
    expect(screen.getByTestId('row')).toHaveClass('outline-offset-[-1px]', 'focused:outline-focus');
    expect(screen.getByTestId('row').className).not.toContain('focus-visible:ring');
  });

  it('transitions neither every property nor opacity nor transform', () => {
    render(
      <TestListItem data-testid='row' isHoverable>
        Content
      </TestListItem>,
    );
    const transitionClasses = screen
      .getByTestId('row')
      .className.split(/\s+/)
      .filter(name => /(^|:)transition/.test(name));
    expect(transitionClasses).not.toHaveLength(0);
    expect(transitionClasses.join(' ')).not.toMatch(/all|opacity|transform/);
  });

  it('keeps the hover outline and tint on a hoverable row and gives it no pressed look', () => {
    render(
      <TestListItem data-testid='row' isHoverable>
        Content
      </TestListItem>,
    );
    expect(screen.getByTestId('row')).toHaveClass(
      'hovered:outline-hover',
      'hover:bg-surface-raised-hover',
    );
    expect(screen.getByTestId('row').className).not.toContain('pressed:');
    expect(screen.getByTestId('row').className).not.toContain('scale-');
  });

  it('gives a row that is not hoverable no hover outline, hover tint or pressed look', () => {
    render(<TestListItem data-testid='row'>Content</TestListItem>);
    expect(screen.getByTestId('row')).not.toHaveClass('hovered:outline-hover');
    expect(screen.getByTestId('row').className).not.toContain('hover:bg-');
    expect(screen.getByTestId('row').className).not.toContain('pressed:');
    expect(screen.getByTestId('row').className).not.toContain('scale-');
  });

  it.each<[string, ListItemProps['surface'], string, string]>([
    ["a caller's fill win over the default surface", undefined, 'bg-muted', 'bg-surface-raised'],
    [
      "an explicit surface win over a caller's fill",
      ListItemSurface.Inset,
      'bg-surface-raised-inset',
      'bg-muted',
    ],
  ])('lets %s', (_label, surface, kept, dropped) => {
    render(
      <TestListItem className='bg-muted' data-testid='row' surface={surface}>
        Content
      </TestListItem>,
    );
    expect(screen.getByTestId('row')).toHaveClass(kept);
    expect(screen.getByTestId('row')).not.toHaveClass(dropped);
  });

  it("lets a caller's className win over the frame's on conflict", () => {
    render(
      <TestListItem className='rounded-none' data-testid='row'>
        Content
      </TestListItem>,
    );
    expect(screen.getByTestId('row')).toHaveClass('rounded-none');
    expect(screen.getByTestId('row')).not.toHaveClass('rounded-lg');
  });
});

describe('ListItem density', () => {
  let warn: MockInstance<typeof logger.warn>;

  beforeEach(() => {
    warn = vi.spyOn(logger, 'warn').mockReturnValue(undefined);
  });

  afterEach(() => {
    warn.mockRestore();
  });

  it('takes the regular padding without a density', () => {
    render(<TestListItem data-testid='row'>Content</TestListItem>);
    expect(screen.getByTestId('row')).toHaveClass('py-2.5', 'pr-3', 'pl-2');
  });

  it('takes the compact padding, and none of the regular, for the compact density', () => {
    render(
      <TestListItem data-testid='row' density={ListItemDensity.Compact}>
        Content
      </TestListItem>,
    );
    expect(screen.getByTestId('row')).toHaveClass('pt-1.5', 'pr-1.5', 'pb-3', 'pl-3');
    expect(screen.getByTestId('row')).not.toHaveClass('py-2.5');
  });

  it("lets a caller's padding replace the regular one without a density, and warns nothing", () => {
    render(
      <TestListItem className='pl-6' data-testid='row'>
        Content
      </TestListItem>,
    );
    expect(screen.getByTestId('row')).toHaveClass('pl-6', 'py-2.5', 'pr-3');
    expect(screen.getByTestId('row')).not.toHaveClass('pl-2');
    expect(warn).not.toHaveBeenCalled();
  });

  it("drops a caller's padding against the compact density, and warns that it did", () => {
    render(
      <TestListItem className='pl-6' data-testid='row' density={ListItemDensity.Compact}>
        Content
      </TestListItem>,
    );
    expect(screen.getByTestId('row')).toHaveClass('pl-3');
    expect(screen.getByTestId('row')).not.toHaveClass('pl-6');
    expect(warn).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('dropped "pl-6"'));
  });
});
