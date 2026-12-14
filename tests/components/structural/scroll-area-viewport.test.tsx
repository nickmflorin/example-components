import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ScrollAreaViewportSelector } from '../../../src/components/structural/scroll-area-viewport';
import { ScrollArea } from '../../../src/shadcn/scroll-area';

describe('ScrollAreaViewportSelector', () => {
  it('matches the viewport the scroll area renders its content in', () => {
    render(<ScrollArea>Scroll content</ScrollArea>);
    expect(
      screen.getByText('Scroll content', { selector: `${ScrollAreaViewportSelector} *` }),
    ).toBeInTheDocument();
  });

  it('matches nothing outside a scroll area', () => {
    render(<p>Plain content</p>);
    expect(
      screen.queryByText('Plain content', { selector: `${ScrollAreaViewportSelector} *` }),
    ).toBeNull();
  });
});
