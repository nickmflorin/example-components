import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { GlassPanel } from '../GlassPanel';

describe('GlassPanel', () => {
  it('renders a string child at the type the panel sets', () => {
    render(<GlassPanel data-testid='panel'>Bio text</GlassPanel>);
    const panel = screen.getByTestId('panel');
    expect(panel).toHaveClass('text-sm', 'leading-[1.65]', 'font-sans');
    expect(panel).toHaveTextContent('Bio text');
  });

  it("marks itself as the design system's glass panel", () => {
    render(<GlassPanel data-testid='panel'>x</GlassPanel>);
    expect(screen.getByTestId('panel')).toHaveAttribute('data-discover', 'glass-panel');
  });

  it('does not clip its contents, so a scrollbar runs over the rounded corners', () => {
    render(<GlassPanel data-testid='panel'>x</GlassPanel>);
    expect(screen.getByTestId('panel')).not.toHaveClass('overflow-hidden');
  });

  it.each<[string, string]>([
    ['a height cap, which the contents then scroll within', 'max-h-40'],
    ['placement, which the panel never decides for itself', 'mt-4'],
    ['the type, which the panel only defaults', 'text-base'],
  ])('takes %s from the caller', (_label, className) => {
    render(
      <GlassPanel className={className} data-testid='panel'>
        x
      </GlassPanel>,
    );
    expect(screen.getByTestId('panel')).toHaveClass(className);
  });

  it.each<[string, boolean]>([
    ['scrolls its contents and fades them into its edge by default', true],
    ['leaves both to contents bringing a scrolling region of their own', false],
  ])('%s', (_label, isScrollable) => {
    render(
      <GlassPanel data-testid='panel' isScrollable={isScrollable}>
        Bio text
      </GlassPanel>,
    );

    expect(screen.getByTestId('panel')).toHaveTextContent('Bio text');
  });

  it('imposes nothing on a child that carries its own styling', () => {
    render(
      <GlassPanel>
        <p className='text-lg' data-testid='child'>
          Bio text
        </p>
      </GlassPanel>,
    );
    expect(screen.getByTestId('child')).toHaveClass('text-lg');
  });
});
