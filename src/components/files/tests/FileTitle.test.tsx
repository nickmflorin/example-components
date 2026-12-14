import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { PendingFile } from '../types';

import { FileTitle } from '../FileTitle';
import { FileState } from '../types';

const UnsavedDocument: PendingFile = {
  file: new File(['a roadmap'], 'roadmap.pdf'),
  id: 'pending-1',
  name: 'roadmap.pdf',
  size: 2048,
  state: FileState.Pending,
};

describe('FileTitle', () => {
  it('names the file it is given', () => {
    render(<FileTitle file={UnsavedDocument} />);
    expect(screen.getByText('roadmap.pdf')).toBeInTheDocument();
  });

  it('says nothing of its own when it is given no file', () => {
    render(<FileTitle data-testid='title' />);
    expect(screen.getByTestId('title')).toBeEmptyDOMElement();
  });

  it('carries what the consumer put in it', () => {
    render(
      <FileTitle file={UnsavedDocument}>
        <span>draft</span>
      </FileTitle>,
    );
    expect(screen.getByText('draft')).toBeInTheDocument();
  });

  it('merges the class it is given, so the caller wins the conflict', () => {
    render(<FileTitle className='text-base' data-testid='title' />);
    expect(screen.getByTestId('title')).toHaveClass('text-base', 'truncate');
  });
});
