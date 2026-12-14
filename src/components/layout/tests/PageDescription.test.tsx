import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PageDescription } from '../pages/PageDescription';

const DescriptionClasses = 'max-w-[35rem] text-page-description text-muted-foreground';

describe('PageDescription', () => {
  it('renders a muted body-copy paragraph capped to a readable measure', () => {
    render(<PageDescription>Everything about your roster.</PageDescription>);
    const description = screen.getByText('Everything about your roster.');
    expect(description.tagName).toBe('P');
    expect(description.className).toBe(DescriptionClasses);
  });

  it('merges a consumer className over its defaults rather than behind them', () => {
    render(
      <PageDescription className='text-primary'>Everything about your roster.</PageDescription>,
    );
    const classes = screen.getByText('Everything about your roster.').className.split(' ');
    expect(classes).toContain('text-primary');
    expect(classes).not.toContain('text-muted-foreground');
  });
});
