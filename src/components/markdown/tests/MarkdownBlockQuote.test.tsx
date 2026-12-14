import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { MarkdownBlockQuote } from '../MarkdownBlockQuote';

describe('MarkdownBlockQuote', () => {
  it('sets the quote apart from the prose around it', () => {
    render(<MarkdownBlockQuote data-testid='quote'>a quote</MarkdownBlockQuote>);
    const quote = screen.getByTestId('quote');
    expect(quote).toHaveClass('italic', 'text-muted-foreground');
    expect(quote).toHaveClass('border-l-2', 'pl-3');
  });

  it('steps its rule and its indent together as the column widens', () => {
    render(<MarkdownBlockQuote data-testid='quote'>a quote</MarkdownBlockQuote>);
    const quote = screen.getByTestId('quote');
    expect(quote).toHaveClass('@min-markdown/markdown:border-l-4');
    expect(quote).toHaveClass('@min-markdown/markdown:pl-4');
  });

  it("merges the caller's classes over its own", () => {
    render(
      <MarkdownBlockQuote className='not-italic' data-testid='quote'>
        a quote
      </MarkdownBlockQuote>,
    );
    const quote = screen.getByTestId('quote');
    expect(quote).toHaveClass('not-italic');
    expect(quote).not.toHaveClass('italic');
  });
});
