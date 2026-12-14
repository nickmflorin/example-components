import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ListItemActions } from '../../../src/components/lists';

describe('ListItemActions', () => {
  it("renders its children and merges a caller's className", () => {
    render(
      <ListItemActions className='extra' data-testid='actions'>
        <button type='button'>Open</button>
      </ListItemActions>,
    );
    expect(screen.getByRole('button', { name: 'Open' })).toBeInTheDocument();
    expect(screen.getByTestId('actions')).toHaveClass('extra', 'shrink-0');
  });
});
