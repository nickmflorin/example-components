import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { ControlSize } from '@/appearance/enums';
import { ControlHeightPixels } from '@/appearance/sizes';

const ThemeSheet = readFileSync(
  join(__dirname, '..', '..', 'src', 'styles', 'theme', 'index.css'),
  'utf8',
);

const PixelsPerRem = 16;

const tokenPixels = (step: ControlSize): number =>
  Number(new RegExp(`--spacing-control-${step}:\\s*([\\d.]+)rem;`).exec(ThemeSheet)?.at(1)) *
  PixelsPerRem;

describe('ControlHeightPixels', () => {
  it.each(Object.values(ControlSize))(
    'holds the %s height its --spacing-control token declares',
    step => {
      expect(ControlHeightPixels[step]).toBe(tokenPixels(step));
    },
  );
});
