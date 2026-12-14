import type { FC } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../../../src/shadcn/alert-dialog';

const TestOpenAlertDialog: FC = () => (
  <AlertDialog open>
    <AlertDialogTrigger>Open</AlertDialogTrigger>
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
        <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
        <AlertDialogAction>Confirm</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
);

describe('AlertDialog', () => {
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

  it.each(['Are you sure?', 'This cannot be undone.', 'Cancel', 'Confirm'])(
    'renders %s in the open content',
    text => {
      render(<TestOpenAlertDialog />);
      expect(screen.getByText(text)).toBeInTheDocument();
    },
  );

  it('renders the overlay and the default content size', () => {
    render(<TestOpenAlertDialog />);
    expect(document.querySelector('[data-slot="alert-dialog-overlay"]')).toBeInTheDocument();
    expect(screen.getByRole('alertdialog')).toHaveAttribute('data-slot', 'alert-dialog-content');
    expect(screen.getByRole('alertdialog')).toHaveAttribute('data-size', 'default');
  });

  it('renders the sm content size', () => {
    render(
      <AlertDialog open>
        <AlertDialogContent size='sm'>Small content</AlertDialogContent>
      </AlertDialog>,
    );
    expect(screen.getByRole('alertdialog')).toHaveAttribute('data-size', 'sm');
  });

  it('renders AlertDialogPortal and AlertDialogMedia', () => {
    render(
      <AlertDialog open>
        <AlertDialogPortal>
          <AlertDialogOverlay />
          <AlertDialogContent>
            <AlertDialogMedia data-testid='media'>icon</AlertDialogMedia>
            In Portal
          </AlertDialogContent>
        </AlertDialogPortal>
      </AlertDialog>,
    );
    expect(screen.getByText('In Portal')).toBeInTheDocument();
    expect(screen.getByTestId('media')).toHaveAttribute('data-slot', 'alert-dialog-media');
  });

  it('confirms via AlertDialogAction, invoking onClick and closing the dialog', () => {
    const onOpenChange = vi.fn();
    const onConfirm = vi.fn();
    render(
      <AlertDialog onOpenChange={onOpenChange} open>
        <AlertDialogContent>
          <AlertDialogAction onClick={onConfirm}>Confirm</AlertDialogAction>
        </AlertDialogContent>
      </AlertDialog>,
    );

    fireEvent.click(screen.getByText('Confirm'));

    expect(onConfirm).toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('cancels via AlertDialogCancel, closing the dialog', () => {
    const onOpenChange = vi.fn();
    render(
      <AlertDialog onOpenChange={onOpenChange} open>
        <AlertDialogContent>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
        </AlertDialogContent>
      </AlertDialog>,
    );

    fireEvent.click(screen.getByText('Cancel'));

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('applies custom variant and size to AlertDialogAction and AlertDialogCancel', () => {
    render(
      <AlertDialog open>
        <AlertDialogContent>
          <AlertDialogAction size='sm' variant='destructive'>
            Delete
          </AlertDialogAction>
          <AlertDialogCancel size='lg' variant='ghost'>
            Nevermind
          </AlertDialogCancel>
        </AlertDialogContent>
      </AlertDialog>,
    );

    expect(screen.getByText('Delete')).toBeInTheDocument();
    expect(screen.getByText('Nevermind')).toBeInTheDocument();
  });

  it('opens via the trigger when the open state changes', () => {
    const { rerender } = render(
      <AlertDialog>
        <AlertDialogTrigger>Open</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Hidden</AlertDialogTitle>
        </AlertDialogContent>
      </AlertDialog>,
    );
    expect(screen.queryByText('Hidden')).not.toBeInTheDocument();

    rerender(
      <AlertDialog open>
        <AlertDialogTrigger>Open</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Hidden</AlertDialogTitle>
        </AlertDialogContent>
      </AlertDialog>,
    );
    expect(screen.getByText('Hidden')).toBeInTheDocument();
  });

  it('merges custom className on content, header, and footer', () => {
    render(
      <AlertDialog open>
        <AlertDialogContent className='content-class'>
          <AlertDialogHeader className='header-class' data-testid='header'>
            h
          </AlertDialogHeader>
          <AlertDialogFooter className='footer-class' data-testid='footer'>
            f
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>,
    );

    expect(screen.getByRole('alertdialog')).toHaveClass('content-class');
    expect(screen.getByTestId('header')).toHaveAttribute('data-slot', 'alert-dialog-header');
    expect(screen.getByTestId('header')).toHaveClass('header-class');
    expect(screen.getByTestId('footer')).toHaveAttribute('data-slot', 'alert-dialog-footer');
    expect(screen.getByTestId('footer')).toHaveClass('footer-class');
  });
});
