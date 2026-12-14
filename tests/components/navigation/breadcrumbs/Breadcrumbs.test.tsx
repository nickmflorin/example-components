import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Breadcrumbs } from '../../../../src/components/navigation/breadcrumbs/Breadcrumbs';

describe('Breadcrumbs', () => {
  it('renders the segments in a list inside a labelled navigation landmark', () => {
    render(
      <Breadcrumbs aria-label='Trail'>
        <li>Segment</li>
      </Breadcrumbs>,
    );
    const trail = screen.getByRole('navigation', { name: 'Trail' });
    expect(within(trail).getByRole('list')).toBeInTheDocument();
    expect(within(trail).getByRole('listitem')).toHaveTextContent('Segment');
  });

  it('renders only the list in the navigation when no back is given', () => {
    render(
      <Breadcrumbs aria-label='Trail'>
        <li>Segment</li>
      </Breadcrumbs>,
    );
    const trail = screen.getByRole('navigation', { name: 'Trail' });
    expect(trail.textContent).toBe('Segment');
    expect(within(trail).getAllByRole('list')).toHaveLength(1);
  });

  it('lays the navigation out as a row and keeps the list wrapping', () => {
    render(
      <Breadcrumbs aria-label='Trail' className='custom-class'>
        <li>Segment</li>
      </Breadcrumbs>,
    );
    const trail = screen.getByRole('navigation', { name: 'Trail' });
    expect(trail).toHaveClass('flex', 'items-center', 'gap-1.5', 'custom-class');
    expect(within(trail).getByRole('list')).toHaveClass('flex-wrap');
  });

  it('draws the back slot before the segment list, outside it', () => {
    render(
      <Breadcrumbs aria-label='Trail' back={<span>Back slot</span>}>
        <li>Segment</li>
      </Breadcrumbs>,
    );
    const trail = screen.getByRole('navigation', { name: 'Trail' });
    expect(trail).toHaveTextContent('Back slotSegment');
    expect(
      within(within(trail).getByRole('list')).queryByText('Back slot'),
    ).not.toBeInTheDocument();
  });
});
