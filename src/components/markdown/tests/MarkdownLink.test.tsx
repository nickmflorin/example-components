import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { MarkdownLink } from '../MarkdownLink';

describe('MarkdownLink', () => {
  it('opens in a new tab without handing the opener to the page it opens', () => {
    render(<MarkdownLink href='https://example.com'>go</MarkdownLink>);
    const link = screen.getByRole('link', { name: 'go' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('keeps those two attributes when a caller supplies its own', () => {
    render(
      <MarkdownLink href='https://example.com' rel='' target='_self'>
        go
      </MarkdownLink>,
    );
    const link = screen.getByRole('link', { name: 'go' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it("merges the caller's classes alongside its own", () => {
    render(
      <MarkdownLink className='font-bold' href='https://example.com'>
        go
      </MarkdownLink>,
    );
    expect(screen.getByRole('link', { name: 'go' })).toHaveClass('font-bold', 'text-primary');
  });
});
