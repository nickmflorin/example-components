import type { FC } from 'react';
import { useState } from 'react';

import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { ConfirmDialogProps } from '../../../src/components/dialogs/ConfirmDialog';

import { ConfirmDialog } from '../../../src/components/dialogs/ConfirmDialog';

const TestConfirmDialog: FC<Partial<ConfirmDialogProps>> = props => (
  <ConfirmDialog
    cancelLabel='Cancel'
    confirmLabel='Remove Access'
    description='This action cannot be undone.'
    isOpen
    isPending={false}
    onConfirm={vi.fn()}
    onOpenChange={vi.fn()}
    title='Are you sure?'
    {...props}
  />
);

const OpenerWithDialog: FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button onClick={() => setIsOpen(true)} type='button'>
        Open
      </button>
      <TestConfirmDialog isOpen={isOpen} onOpenChange={setIsOpen} />
    </>
  );
};

const VanishingOpenerWithDialog: FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      {isOpen ? null : (
        <button onClick={() => setIsOpen(true)} type='button'>
          Open
        </button>
      )}
      <TestConfirmDialog isOpen={isOpen} onOpenChange={setIsOpen} />
    </>
  );
};

const SvgOpenerWithDialog: FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <svg aria-label='Open' onClick={() => setIsOpen(true)} role='button' tabIndex={0} />
      <TestConfirmDialog isOpen={isOpen} onOpenChange={setIsOpen} />
    </>
  );
};

describe('ConfirmDialog', () => {
  it('returns no focus when the element that opened it is not an HTML element', async () => {
    expect.hasAssertions();
    render(<SvgOpenerWithDialog />);
    const opener = screen.getByRole('button', { name: 'Open' });
    opener.focus();
    fireEvent.click(opener);
    await screen.findByRole('alertdialog');
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => {
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });
    expect(opener).not.toHaveFocus();
  });

  it('focuses nothing it recorded when the opener is gone by the time it closes', async () => {
    expect.hasAssertions();
    render(<VanishingOpenerWithDialog />);
    const opener = screen.getByRole('button', { name: 'Open' });
    opener.focus();
    fireEvent.click(opener);
    await screen.findByRole('alertdialog');
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => {
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });
    expect(opener).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open' })).not.toHaveFocus();
  });

  it('returns focus to the element focused when it opened, once it closes', async () => {
    expect.hasAssertions();
    render(<OpenerWithDialog />);
    const opener = screen.getByRole('button', { name: 'Open' });
    opener.focus();
    fireEvent.click(opener);
    await screen.findByRole('alertdialog');
    expect(opener).not.toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => {
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });
    expect(opener).toHaveFocus();
  });

  it('reports a confirm and stays open', () => {
    expect.hasAssertions();
    const onConfirm = vi.fn();
    const onOpenChange = vi.fn();
    render(<TestConfirmDialog onConfirm={onConfirm} onOpenChange={onOpenChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Remove Access' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('disables the confirm when asked to', () => {
    expect.hasAssertions();
    render(<TestConfirmDialog isConfirmDisabled />);
    expect(screen.getByRole('button', { name: 'Remove Access' })).toBeDisabled();
  });

  it('asks to close when Cancel is clicked', () => {
    expect.hasAssertions();
    const onOpenChange = vi.fn();
    render(<TestConfirmDialog onOpenChange={onOpenChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
  });

  it('ignores dismissal, disables Cancel and loads the confirm while pending', () => {
    expect.hasAssertions();
    const onOpenChange = vi.fn();
    render(<TestConfirmDialog isPending onOpenChange={onOpenChange} />);
    fireEvent.keyDown(screen.getByRole('alertdialog'), { key: 'Escape' });
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Remove Access' })).toHaveAttribute(
      'aria-busy',
      'true',
    );
  });

  it('shows the error it is given in an alert, beside the children', () => {
    expect.hasAssertions();
    render(
      <TestConfirmDialog error='Could not remove access'>
        <input aria-label='Name' />
      </TestConfirmDialog>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Could not remove access');
    expect(screen.getByRole('textbox', { name: 'Name' })).toBeInTheDocument();
  });

  it.each([null, undefined])('shows no alert for an error of %s', error => {
    expect.hasAssertions();
    render(<TestConfirmDialog error={error} />);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
