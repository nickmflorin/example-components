import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PageEyebrow } from '../pages/PageEyebrow';
import { PageKickerClassNames } from '../pages/style';

describe('PageEyebrow', () => {
  it('renders the kicker treatment as a paragraph', () => {
    render(<PageEyebrow>Your items</PageEyebrow>);
    const eyebrow = screen.getByText('Your items');
    expect(eyebrow.tagName).toBe('P');
    expect(eyebrow.className.split(' ').sort()).toStrictEqual(
      PageKickerClassNames.split(' ').sort(),
    );
  });

  it('merges a consumer className over its defaults rather than behind them', () => {
    render(<PageEyebrow className='text-muted-foreground'>Your items</PageEyebrow>);
    const classes = screen.getByText('Your items').className.split(' ');
    expect(classes).toContain('text-muted-foreground');
    expect(classes).not.toContain('text-primary');
  });
});
