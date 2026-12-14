import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { PendingFile, SavedFile } from '../types';

import { FileDescription } from '../FileDescription';
import { FileState } from '../types';

const UnsavedDocument: PendingFile = {
  file: new File(['a roadmap'], 'roadmap.pdf'),
  id: 'pending-1',
  name: 'roadmap.pdf',
  size: 2048,
  state: FileState.Pending,
};

const StoredDocument: SavedFile<unknown> = {
  custom: null,
  id: 'file-1',
  name: 'notes.md',
  size: 512,
  state: FileState.Saved,
  uploadedAt: Date.parse('2026-08-19T10:00:00.000Z'),
};

describe('FileDescription', () => {
  it('quotes the size of the file it is given', () => {
    render(<FileDescription file={UnsavedDocument} />);
    expect(screen.getByText('2 kB')).toBeInTheDocument();
  });

  it('says nothing of its own when it is given no file', () => {
    render(<FileDescription data-testid='description' />);
    expect(screen.getByTestId('description')).toBeEmptyDOMElement();
  });

  it('shows when a file the store knows about landed', () => {
    render(<FileDescription file={StoredDocument} />);
    expect(screen.getByRole('time')).toBeInTheDocument();
  });

  it('shows no instant for a file that is still going', () => {
    render(<FileDescription file={UnsavedDocument} />);
    expect(screen.queryByRole('time')).not.toBeInTheDocument();
  });

  it('renders the instant the consumer supplies in place of the one it would derive', () => {
    render(<FileDescription file={StoredDocument} time={<span>yesterday</span>} />);
    expect(screen.queryByRole('time')).not.toBeInTheDocument();
  });

  it('renders the instant the consumer supplies even where it has no file of its own', () => {
    render(<FileDescription time={<span>yesterday</span>} />);
    expect(screen.getByText('yesterday')).toBeInTheDocument();
  });

  it('carries what the consumer put in it', () => {
    render(
      <FileDescription file={StoredDocument}>
        <span>shared with the team</span>
      </FileDescription>,
    );
    expect(screen.getByText('shared with the team')).toBeInTheDocument();
  });

  it('merges the class it is given, so the caller wins the conflict', () => {
    render(<FileDescription className='text-sm' data-testid='description' />);
    expect(screen.getByTestId('description')).toHaveClass('text-sm', 'flex');
  });
});
