import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ListItemHeader } from '../../../src/components/lists';

describe('ListItemHeader', () => {
  it("renders its children and merges a caller's className", () => {
    render(
      <ListItemHeader className='extra' data-testid='header'>
        Heading
      </ListItemHeader>,
    );
    expect(screen.getByTestId('header')).toHaveTextContent('Heading');
    expect(screen.getByTestId('header')).toHaveClass('extra', 'min-w-0');
  });
});
