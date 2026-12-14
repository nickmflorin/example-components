import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { CardAction } from '@/components/cards/CardAction';

describe('CardAction', () => {
  it('has data-slot="card-action"', () => {
    expect.hasAssertions();
    render(<CardAction data-testid='root'>act</CardAction>);
    expect(screen.getByTestId('root')).toHaveAttribute('data-slot', 'card-action');
  });

  it('merges the caller className with its own', () => {
    expect.hasAssertions();
    render(
      <CardAction className='extra-class' data-testid='root'>
        act
      </CardAction>,
    );
    expect(screen.getByTestId('root')).toHaveClass('extra-class', 'ms-auto', 'shrink-0');
  });

  it('caps every direct child at the height of the row', () => {
    expect.hasAssertions();
    render(<CardAction data-testid='root'>act</CardAction>);
    expect(screen.getByTestId('root')).toHaveClass('[&>*]:max-h-full');
  });

  it('lets the caller className beat a conflicting default', () => {
    expect.hasAssertions();
    render(
      <CardAction className='ms-0' data-testid='root'>
        act
      </CardAction>,
    );
    expect(screen.getByTestId('root')).toHaveClass('ms-0');
    expect(screen.getByTestId('root')).not.toHaveClass('ms-auto');
  });

  it('passes props and children through to the element', () => {
    expect.hasAssertions();
    render(
      <CardAction aria-label='row actions' data-testid='root' id='actions'>
        <button type='button'>Edit</button>
      </CardAction>,
    );
    expect(screen.getByTestId('root')).toHaveAttribute('aria-label', 'row actions');
    expect(screen.getByTestId('root')).toHaveAttribute('id', 'actions');
    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument();
  });
});
