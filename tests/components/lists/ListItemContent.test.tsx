import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ListItemContent } from '../../../src/components/lists';

describe('ListItemContent', () => {
  it("renders its children and merges a caller's className", () => {
    render(
      <ListItemContent className='extra' data-testid='content'>
        Body text
      </ListItemContent>,
    );
    expect(screen.getByTestId('content')).toHaveTextContent('Body text');
    expect(screen.getByTestId('content')).toHaveClass('extra', 'min-w-0');
  });
});
