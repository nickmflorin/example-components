import type { FC } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { FileListItemProps } from '../FileListItem';

import { FileListItem } from '../FileListItem';

const TestFileListItem: FC<FileListItemProps> = props => (
  <ul>
    <FileListItem {...props} />
  </ul>
);

describe('FileListItem', () => {
  it('draws the row its content sits in', () => {
    render(<TestFileListItem>roadmap.pdf</TestFileListItem>);
    expect(screen.getByRole('listitem')).toHaveTextContent('roadmap.pdf');
  });

  it('merges the class it is given, so the caller wins the conflict', () => {
    render(<TestFileListItem className='px-4' />);
    expect(screen.getByRole('listitem')).toHaveClass('px-4', 'rounded-lg');
  });
});
