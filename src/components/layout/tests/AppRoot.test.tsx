import { createRef } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { AppRoot } from '../frame/AppRoot';

const AppRootClasses =
  'relative flex h-dvh max-h-dvh min-h-dvh w-full max-w-full min-w-full flex-col overflow-hidden';

describe('AppRoot', () => {
  it('resolves to one viewport, pinned at all three dimension values, and hides overflow', () => {
    render(<AppRoot data-testid='app-root'>Application content</AppRoot>);
    expect(screen.getByTestId('app-root').className).toBe(AppRootClasses);
  });

  it('is a flex column whose height is definite, so a flex-1/min-h-0 chain below engages', () => {
    render(<AppRoot data-testid='app-root'>Application content</AppRoot>);
    const classes = screen.getByTestId('app-root').className.split(' ');
    expect(classes).toStrictEqual(
      expect.arrayContaining(['flex', 'flex-col', 'h-dvh', 'max-h-dvh', 'min-h-dvh']),
    );
  });

  it('lets a consumer class win a conflict with a default', () => {
    render(
      <AppRoot className='max-h-screen' data-testid='app-root'>
        Application content
      </AppRoot>,
    );
    const classes = screen.getByTestId('app-root').className.split(' ');
    expect(classes).toContain('max-h-screen');
    expect(classes).not.toContain('max-h-dvh');
  });

  it('keeps its overflow ahead of a caller class, and still takes other caller classes', () => {
    render(
      <AppRoot className='overflow-visible rounded-lg' data-testid='app-root'>
        Application content
      </AppRoot>,
    );
    const classes = screen.getByTestId('app-root').className.split(' ');
    expect(classes).toContain('overflow-hidden');
    expect(classes).not.toContain('overflow-visible');
    expect(classes).toContain('rounded-lg');
  });

  it('forwards the full prop surface of the div it wraps, the ref included', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <AppRoot data-role='viewport' data-testid='app-root' id='application-root' ref={ref}>
        Application content
      </AppRoot>,
    );
    const root = screen.getByTestId('app-root');
    expect(root.id).toBe('application-root');
    expect(root.dataset.role).toBe('viewport');
    expect(ref.current).toBe(root);
  });
});
