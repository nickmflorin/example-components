import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { Status } from '@/appearance/enums';
import { IconCircle } from '@/components/icons/IconCircle';
import { StatusIcon } from '@/components/statuses/StatusIcon';

describe('StatusIcon', () => {
  it.each<[`${Status}`, string]>([
    ['empty', 'lucide-ghost'],
    ['error', 'lucide-unplug'],
    ['info', 'lucide-lightbulb'],
    ['success', 'lucide-circle-check'],
    ['warning', 'lucide-traffic-cone'],
  ])('draws the bare %s glyph on its own', (status, glyph) => {
    render(<StatusIcon data-testid='glyph' status={status} />);
    expect(screen.getByTestId('glyph')).toHaveClass(glyph);
  });

  it.each<[`${Status}`, string]>([
    ['empty', 'lucide-ghost'],
    ['error', 'lucide-unplug'],
    ['info', 'lucide-lightbulb'],
    ['success', 'lucide-check'],
    ['warning', 'lucide-siren'],
  ])('draws the circled %s glyph inside an icon circle', (status, glyph) => {
    render(
      <IconCircle>
        <StatusIcon data-testid='glyph' status={status} />
      </IconCircle>,
    );
    expect(screen.getByTestId('glyph')).toHaveClass(glyph);
  });

  it('forwards the rest of its props onto the glyph', () => {
    render(<StatusIcon className='size-3' data-testid='glyph' status='info' />);
    expect(screen.getByTestId('glyph')).toHaveClass('size-3');
  });
});
