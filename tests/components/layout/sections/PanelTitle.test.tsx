import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PanelTitle } from '../../../../src/components/layout/sections/PanelTitle';

const SpacingClass = /(^|:)(-?m|p)[a-z]?-|(^|:)(gap|space-[xy])-/;

describe('PanelTitle', () => {
  it('renders its children in a level-two heading', () => {
    render(<PanelTitle>Sessions</PanelTitle>);
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Sessions');
  });

  it('is sized extra-large and semibold', () => {
    render(<PanelTitle>Sessions</PanelTitle>);
    expect(screen.getByRole('heading', { level: 2 })).toHaveClass('text-xl', 'font-semibold');
  });

  it('carries no spacing classes, leaving the space around it to its container', () => {
    render(<PanelTitle>Sessions</PanelTitle>);
    const classes = screen.getByRole('heading', { level: 2 }).className.split(' ');
    expect(classes.filter(entry => SpacingClass.test(entry))).toStrictEqual([]);
  });

  it('takes a caller class and forwards the props of the heading it wraps', () => {
    render(
      <PanelTitle className='text-primary' id='sessions-title'>
        Sessions
      </PanelTitle>,
    );
    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading).toHaveClass('text-xl', 'text-primary');
    expect(heading).toHaveAttribute('id', 'sessions-title');
  });
});
