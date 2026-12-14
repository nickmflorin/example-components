import type { FC } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { DialogContentProps } from '../../../src/components/dialogs/DialogContent';

import { Dialog } from '../../../src/components/dialogs/Dialog';
import { DialogContent } from '../../../src/components/dialogs/DialogContent';
import { DialogDescription } from '../../../src/components/dialogs/DialogDescription';
import { DialogTitle } from '../../../src/components/dialogs/DialogTitle';

const TestDialogContent: FC<DialogContentProps> = props => (
  <Dialog defaultOpen>
    <DialogContent {...props}>
      <DialogTitle>The Title</DialogTitle>
      <DialogDescription>The Description</DialogDescription>
    </DialogContent>
  </Dialog>
);

describe('DialogContent', () => {
  it.each<[string, DialogContentProps, number]>([
    ['renders the close button by default', {}, 1],
    ['renders the close button when asked', { hasCloseButton: true }, 1],
    ['leaves the close button out when asked', { hasCloseButton: false }, 0],
  ])('%s', (_label, props, closeButtonCount) => {
    render(<TestDialogContent {...props} />);
    expect(screen.queryAllByRole('button', { name: 'Close' })).toHaveLength(closeButtonCount);
  });
});
