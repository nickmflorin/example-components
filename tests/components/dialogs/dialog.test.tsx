import { render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../../../src/shadcn/dialog';

const renderDialog = (showCloseButton?: boolean) =>
  render(
    <Dialog defaultOpen>
      <DialogTrigger>Open</DialogTrigger>
      <DialogContent
        className='content-class'
        data-testid='dialog-content'
        showCloseButton={showCloseButton}
      >
        <DialogHeader className='header-class' data-testid='dialog-header'>
          <DialogTitle className='title-class' data-testid='dialog-title'>
            The Title
          </DialogTitle>
          <DialogDescription className='desc-class' data-testid='dialog-description'>
            The Description
          </DialogDescription>
        </DialogHeader>
        Body content
        <DialogFooter className='footer-class' data-testid='dialog-footer'>
          <DialogClose>Dismiss</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>,
  );

describe('Dialog', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
    Element.prototype.hasPointerCapture = vi.fn(() => false);
    Element.prototype.releasePointerCapture = vi.fn();
    global.ResizeObserver = class {
      disconnect = vi.fn();
      observe = vi.fn();
      unobserve = vi.fn();
    };
  });

  it.each(['The Title', 'The Description', 'Body content', 'Close'])(
    'renders %s in an open dialog with the default close button',
    text => {
      renderDialog();
      expect(screen.getByText(text)).toBeInTheDocument();
    },
  );

  it('renders the overlay behind an open dialog', () => {
    renderDialog();
    expect(document.querySelector('[data-slot="dialog-overlay"]')).toBeInTheDocument();
  });

  it.each<[string, string]>([
    ['dialog-content', 'content-class'],
    ['dialog-header', 'header-class'],
    ['dialog-footer', 'footer-class'],
    ['dialog-title', 'title-class'],
    ['dialog-description', 'desc-class'],
  ])('merges the caller className onto the %s slot', (slot, className) => {
    renderDialog();
    expect(screen.getByTestId(slot)).toHaveAttribute('data-slot', slot);
    expect(screen.getByTestId(slot)).toHaveClass(className);
  });

  it('omits the close button when showCloseButton is false', () => {
    renderDialog(false);
    expect(screen.queryByText('Close')).not.toBeInTheDocument();
  });
});
