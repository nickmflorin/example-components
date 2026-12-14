import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { MarkdownHeadingOrder } from '../MarkdownHeading';

import { MarkdownHeading } from '../MarkdownHeading';

const Orders: [MarkdownHeadingOrder][] = [[1], [2], [3], [4]];

const NarrowestSizes: [MarkdownHeadingOrder, string][] = [
  [1, 'text-xl'],
  [2, 'text-lg'],
  [3, 'text-base'],
  [4, 'text-sm'],
];

const NarrowestTopMargins: [MarkdownHeadingOrder, string][] = [
  [1, 'mt-6'],
  [2, 'mt-6'],
  [3, 'mt-4'],
  [4, 'mt-3'],
];

describe('MarkdownHeading', () => {
  it.each(Orders)('renders order %i as the heading element of that level', order => {
    render(<MarkdownHeading order={order}>Heading</MarkdownHeading>);
    expect(screen.getByRole('heading', { level: order })).toBeInTheDocument();
  });

  it.each(NarrowestSizes)('sizes order %i at %s on the narrowest step', (order, size) => {
    render(<MarkdownHeading order={order}>Heading</MarkdownHeading>);
    expect(screen.getByRole('heading', { level: order })).toHaveClass(size);
  });

  it.each(NarrowestTopMargins)('spaces order %i at %s on the narrowest step', (order, margin) => {
    render(<MarkdownHeading order={order}>Heading</MarkdownHeading>);
    expect(screen.getByRole('heading', { level: order })).toHaveClass(margin);
  });

  it('weights the first order heavier than the levels beneath it', () => {
    render(
      <>
        <MarkdownHeading order={1}>One</MarkdownHeading>
        <MarkdownHeading order={2}>Two</MarkdownHeading>
      </>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveClass('font-bold');
    expect(screen.getByRole('heading', { level: 2 })).toHaveClass('font-semibold');
  });

  it('steps its margin at the first stop and its size only at the second', () => {
    render(<MarkdownHeading order={1}>Heading</MarkdownHeading>);
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveClass('@min-markdown/markdown:mt-8');
    expect(heading).toHaveClass('@min-markdown-wide/markdown:text-2xl');
    expect(heading.className).not.toMatch(/@min-markdown\/markdown:text-/);
  });

  it("merges the caller's classes over the step it sits on", () => {
    render(
      <MarkdownHeading className='text-5xl' order={1}>
        Heading
      </MarkdownHeading>,
    );
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveClass('text-5xl');
    expect(heading).not.toHaveClass('text-xl');
  });
});
