import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { SidebarInsetFrame } from '../SidebarInsetFrame';

describe('SidebarInsetFrame', () => {
  it('returns its children unwrapped when it is not inset', () => {
    render(
      <SidebarInsetFrame data-testid='frame' width={240}>
        <span data-testid='rail' />
      </SidebarInsetFrame>,
    );
    expect(screen.getByTestId('rail')).toBeInTheDocument();
    expect(screen.queryByTestId('frame')).toBeNull();
  });

  it('wraps its children in the inset frame when it is inset', () => {
    render(
      <SidebarInsetFrame className='mt-6' data-testid='frame' isInset width={240}>
        <span data-testid='rail' />
      </SidebarInsetFrame>,
    );
    const frame = screen.getByTestId('frame');
    expect(frame).toHaveClass('py-2', 'pl-2', 'shrink-0', 'mt-6');
    expect(frame).toContainElement(screen.getByTestId('rail'));
  });

  it('sizes the frame from the width, merging the style it is given', () => {
    render(
      <SidebarInsetFrame data-testid='frame' isInset style={{ opacity: 0.5 }} width={240}>
        <span data-testid='rail' />
      </SidebarInsetFrame>,
    );
    expect(screen.getByTestId('frame')).toHaveStyle({ opacity: '0.5', width: '240px' });
  });

  it('writes no width when it is given none, so a class can state one', () => {
    render(
      <SidebarInsetFrame className='w-[240px]' data-testid='frame' isInset>
        <span data-testid='rail' />
      </SidebarInsetFrame>,
    );
    expect(screen.getByTestId('frame').style.width).toBe('');
    expect(screen.getByTestId('frame')).toHaveClass('w-[240px]');
  });
});
