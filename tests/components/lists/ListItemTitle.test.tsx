import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ListItemTitle } from '../../../src/components/lists';

describe('ListItemTitle', () => {
  it("renders its children and merges a caller's className", () => {
    render(
      <ListItemTitle className='extra' data-testid='title'>
        On Anger
      </ListItemTitle>,
    );
    expect(screen.getByTestId('title')).toHaveTextContent('On Anger');
    expect(screen.getByTestId('title')).toHaveClass('extra', 'min-w-0');
  });
});
