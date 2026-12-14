import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { FileListContainer } from '../FileListContainer';

describe('FileListContainer', () => {
  it('draws the list its rows sit in', () => {
    render(
      <FileListContainer>
        <li>roadmap.pdf</li>
      </FileListContainer>,
    );
    expect(screen.getByRole('list')).toContainElement(screen.getByRole('listitem'));
  });

  it('merges the class it is given onto the element, so the caller wins the conflict', () => {
    render(<FileListContainer className='gap-4' data-testid='files' />);
    expect(screen.getByTestId('files')).toHaveClass('gap-4', 'flex');
  });
});
