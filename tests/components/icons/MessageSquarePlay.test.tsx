import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { MessageSquarePlay } from '../../../src/components/icons/MessageSquarePlay';

const BubblePath = 'd="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"';

const PlayPath = 'd="M10 7v6l5-3z"';

describe('MessageSquarePlay', () => {
  it('draws the speech bubble and the play triangle inside it', () => {
    render(<MessageSquarePlay data-testid='mark' />);
    const mark = screen.getByTestId('mark');
    expect(mark).toBeInstanceOf(SVGSVGElement);
    expect(mark.innerHTML).toContain(BubblePath);
    expect(mark.innerHTML).toContain(PlayPath);
  });

  it('is hidden from assistive technology by default', () => {
    render(<MessageSquarePlay data-testid='mark' />);
    expect(screen.getByTestId('mark')).toHaveAttribute('aria-hidden', 'true');
  });

  it('takes a caller className', () => {
    render(<MessageSquarePlay className='size-4' data-testid='mark' />);
    expect(screen.getByTestId('mark')).toHaveClass('size-4');
  });
});
