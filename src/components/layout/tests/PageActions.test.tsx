import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PageActions } from '../pages/PageActions';

const ActionsClasses = 'flex items-center gap-3';

describe('PageActions', () => {
  it('renders a centred row holding the page-level controls', () => {
    render(
      <PageActions data-testid='actions'>
        <button type='button'>Add item</button>
      </PageActions>,
    );
    const actions = screen.getByTestId('actions');
    expect(actions.tagName).toBe('DIV');
    expect(actions.className).toBe(ActionsClasses);
  });

  it('merges a consumer className over its defaults rather than behind them', () => {
    render(
      <PageActions className='gap-6' data-testid='actions'>
        <button type='button'>Add item</button>
      </PageActions>,
    );
    const classes = screen.getByTestId('actions').className.split(' ');
    expect(classes).toContain('gap-6');
    expect(classes).not.toContain('gap-3');
  });
});
