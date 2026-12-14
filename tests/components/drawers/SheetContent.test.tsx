import type { FC } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { SheetContentProps } from '../../../src/components/drawers/SheetContent';

import { Sheet, SheetDescription, SheetTitle } from '../../../src/components/drawers/Sheet';
import { SheetContent } from '../../../src/components/drawers/SheetContent';

const TestSheetContent: FC<SheetContentProps> = props => (
  <Sheet open>
    <SheetContent {...props}>
      <SheetTitle>The Title</SheetTitle>
      <SheetDescription>The Description</SheetDescription>
    </SheetContent>
  </Sheet>
);

describe('SheetContent', () => {
  it.each<[string, SheetContentProps, number]>([
    ['renders the close button by default', {}, 1],
    ['renders the close button when asked', { hasCloseButton: true }, 1],
    ['leaves the close button out when asked', { hasCloseButton: false }, 0],
  ])('%s', (_label, props, closeButtonCount) => {
    render(<TestSheetContent {...props} />);
    expect(screen.queryAllByRole('button', { name: 'Close' })).toHaveLength(closeButtonCount);
  });
});
