import { memo } from 'react';

import { describe, expect, it } from 'vitest';

import { Panel } from '../../../../src/components/layout/sections/Panel';
import {
  isPanelComponent,
  markPanel,
} from '../../../../src/components/layout/sections/panel-marker';

describe('panel-marker', () => {
  it('reports a function component as a panel once it has been marked', () => {
    const Marked = () => null;
    expect(isPanelComponent(Marked)).toBe(false);
    markPanel(Marked);
    expect(isPanelComponent(Marked)).toBe(true);
  });

  it('reports a memo component as a panel once it has been marked', () => {
    const Marked = memo(() => null);
    expect(isPanelComponent(Marked)).toBe(false);
    markPanel(Marked);
    expect(isPanelComponent(Marked)).toBe(true);
  });

  it('marks only the component it was given', () => {
    const Marked = () => null;
    const Sibling = () => null;
    markPanel(Marked);
    expect(isPanelComponent(Sibling)).toBe(false);
  });

  it('reports the Panel as marked', () => {
    expect(isPanelComponent(Panel)).toBe(true);
  });

  it('reports a host element type as not a panel', () => {
    expect(isPanelComponent('div')).toBe(false);
  });
});
