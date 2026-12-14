import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ListItemDescription } from '../../../src/components/lists';

describe('ListItemDescription', () => {
  it('wraps its text by default, with no truncation', () => {
    render(<ListItemDescription data-testid='description'>Long text</ListItemDescription>);
    expect(screen.getByTestId('description')).not.toHaveClass('truncate', 'text-nowrap');
    expect(screen.getByTestId('description').className).not.toContain('line-clamp');
  });

  it('truncates to one line with lineClamp 1', () => {
    render(
      <ListItemDescription data-testid='description' lineClamp={1}>
        Long text
      </ListItemDescription>,
    );
    expect(screen.getByTestId('description')).toHaveClass('truncate', 'text-nowrap');
    expect(screen.getByTestId('description')).not.toHaveClass('line-clamp-3', 'line-clamp-4');
  });

  it.each<[string, 3 | 4, string]>([
    ['three', 3, 'line-clamp-3'],
    ['four', 4, 'line-clamp-4'],
  ])('clamps to %s lines', (_label, lineClamp, clampClass) => {
    render(
      <ListItemDescription data-testid='description' lineClamp={lineClamp}>
        Long text
      </ListItemDescription>,
    );
    expect(screen.getByTestId('description')).toHaveClass(clampClass);
    expect(screen.getByTestId('description')).not.toHaveClass('truncate', 'text-nowrap');
  });

  it("merges a caller's className", () => {
    render(
      <ListItemDescription className='extra' data-testid='description'>
        Long text
      </ListItemDescription>,
    );
    expect(screen.getByTestId('description')).toHaveClass('extra');
  });
});
