import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ListItemChipLink } from '../../../src/components/lists';

describe('ListItemChipLink', () => {
  it('renders a link wearing the chip treatment, and merges the caller classes', () => {
    render(
      <ListItemChipLink className='text-xs' to='/library/reading'>
        On Anger
      </ListItemChipLink>,
    );
    expect(screen.getByRole('link', { name: 'On Anger' })).toHaveAttribute(
      'href',
      '/library/reading',
    );
    expect(screen.getByRole('link', { name: 'On Anger' })).toHaveClass('-mx-2', 'text-xs');
  });

  it('takes its focus ring from the shared link rather than drawing an outline of its own', () => {
    render(<ListItemChipLink to='/library/reading'>On Anger</ListItemChipLink>);
    expect(screen.getByRole('link', { name: 'On Anger' })).toHaveClass(
      'focus-visible:ring-2',
      'focus-visible:bg-primary/15',
    );
    expect(screen.getByRole('link', { name: 'On Anger' })).not.toHaveClass(
      'focus-visible:outline-2',
    );
  });
});
