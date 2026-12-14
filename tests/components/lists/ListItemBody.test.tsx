import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ListItemBody } from '../../../src/components/lists';

describe('ListItemBody', () => {
  it("renders its children and merges a caller's className", () => {
    render(
      <ListItemBody className='extra' data-testid='body'>
        Rows
      </ListItemBody>,
    );
    expect(screen.getByTestId('body')).toHaveTextContent('Rows');
    expect(screen.getByTestId('body')).toHaveClass('extra', 'min-w-0');
  });
});
