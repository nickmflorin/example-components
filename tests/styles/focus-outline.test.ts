import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

const BaseSheet = readFileSync(join(__dirname, '..', '..', 'src', 'styles', 'base.css'), 'utf8');

const BaseLayerPattern = /@layer base\s*\{([\s\S]*)\}\s*$/;

const FocusRingRulePattern = /\[data-focus-ring\]\s*\{\s*outline-style:\s*none;\s*\}/;

describe('the base stylesheet focus-ring opt-out', () => {
  it('removes the outline of a [data-focus-ring] element inside @layer base', () => {
    expect(BaseLayerPattern.exec(BaseSheet)?.at(1)).toMatch(FocusRingRulePattern);
  });
});
