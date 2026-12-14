import type { FC } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { BreadcrumbStatic } from '../BreadcrumbStatic';

const TestBreadcrumbStatic: FC = () => (
  <ol>
    <BreadcrumbStatic>My Library</BreadcrumbStatic>
    <BreadcrumbStatic className='text-primary' data-testid='settings'>
      Settings
    </BreadcrumbStatic>
  </ol>
);

describe('BreadcrumbStatic', () => {
  it('renders one list item per segment, so separators do not inflate the count', () => {
    render(<TestBreadcrumbStatic />);
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('names the place without offering anything to follow', () => {
    render(<TestBreadcrumbStatic />);
    expect(screen.getByText('My Library')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('carries no hover treatment, so nothing about it reads as somewhere to go', () => {
    render(<TestBreadcrumbStatic />);
    expect(screen.getByTestId('settings')).not.toHaveClass('hover:text-foreground');
  });

  it('merges the caller class over its own, so a segment can be recolored', () => {
    render(<TestBreadcrumbStatic />);
    expect(screen.getByTestId('settings')).toHaveClass('text-primary');
  });
});
