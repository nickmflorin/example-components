import type { FC } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Drawer } from '../Drawer';
import { DrawerContent } from '../DrawerContent';
import { DrawerTitle } from '../DrawerTitle';

const TestDrawerContent: FC<{ readonly className?: string }> = ({ className }) => (
  <Drawer open>
    <DrawerContent aria-describedby={undefined} className={className}>
      <DrawerTitle>Suggestions</DrawerTitle>
      <p>Suggestions based on your past conversations.</p>
    </DrawerContent>
  </Drawer>
);

describe('DrawerContent', () => {
  it('renders its children in a dialog set on the raised surface', () => {
    render(<TestDrawerContent />);
    const dialog = screen.getByRole('dialog', { name: 'Suggestions' });
    expect(dialog).toHaveTextContent('Suggestions based on your past conversations.');
    expect(dialog).toHaveClass(
      'bg-surface-raised',
      'border-surface-raised-border',
      'text-foreground',
    );
  });

  it('insets a bottom drawer from the viewport sides and rounds its top corners', () => {
    render(<TestDrawerContent />);
    expect(screen.getByRole('dialog')).toHaveClass(
      'data-[vaul-drawer-direction=bottom]:inset-x-3',
      'data-[vaul-drawer-direction=bottom]:rounded-t-xl',
    );
  });

  it('merges a consumer className over its defaults rather than behind them', () => {
    render(<TestDrawerContent className='bg-card' />);
    const classes = screen.getByRole('dialog').className.split(' ');
    expect(classes).toContain('bg-card');
    expect(classes).not.toContain('bg-surface-raised');
  });

  it('marks itself as the drawer content', () => {
    render(<TestDrawerContent />);
    expect(screen.getByRole('dialog')).toHaveAttribute('data-slot', 'drawer-content');
  });
});
