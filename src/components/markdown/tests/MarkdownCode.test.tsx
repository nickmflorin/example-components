import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { MarkdownCode } from '../MarkdownCode';

describe('MarkdownCode', () => {
  it('leaves a fenced block unsized, since the pre around it already carries the step', () => {
    render(<MarkdownCode className='language-js'>block</MarkdownCode>);
    const code = screen.getByText('block');
    expect(code).toHaveClass('font-mono', 'leading-relaxed');
    expect(code).not.toHaveClass('text-xs');
  });

  it('gives a fenced block no surface of its own', () => {
    render(<MarkdownCode className='language-js'>block</MarkdownCode>);
    expect(screen.getByText('block')).not.toHaveClass('bg-muted');
  });

  it('sizes and surfaces inline code, which nothing around it sets apart', () => {
    render(<MarkdownCode>inline</MarkdownCode>);
    const code = screen.getByText('inline');
    expect(code).toHaveClass('bg-muted', 'text-xs');
    expect(code).toHaveClass('@min-markdown-wide/markdown:text-sm');
  });

  it('reads a class naming no language as inline rather than fenced', () => {
    render(<MarkdownCode className='custom'>inline</MarkdownCode>);
    const code = screen.getByText('inline');
    expect(code).toHaveClass('bg-muted', 'custom');
  });
});
