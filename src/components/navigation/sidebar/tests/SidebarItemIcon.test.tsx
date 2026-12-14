import type { FC } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { SidebarItemIcon } from '../items/SidebarItemIcon';

const Glyph: FC = () => <svg data-testid='glyph' />;

describe('SidebarItemIcon', () => {
  it('renders its icon inside the box', () => {
    render(<SidebarItemIcon data-testid='box' icon={Glyph} />);
    expect(screen.getByTestId('box')).toContainElement(screen.getByTestId('glyph'));
  });

  it('draws a fixed square box around the icon', () => {
    render(<SidebarItemIcon data-testid='box' icon={Glyph} />);
    expect(screen.getByTestId('box')).toHaveClass('size-9', 'shrink-0', 'rounded-md');
  });

  it('merges the class it is given, so the caller wins the conflict', () => {
    render(<SidebarItemIcon className='size-4' data-testid='box' icon={Glyph} />);
    const box = screen.getByTestId('box');
    expect(box).toHaveClass('size-4');
    expect(box).not.toHaveClass('size-9');
  });
});
