import { renderToStaticMarkup } from 'react-dom/server';

import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { StripFrame } from '../../../src/components/strips/StripFrame';

describe('StripFrame', () => {
  it('renders its children bare when there is no fitting', () => {
    render(
      <StripFrame attach={vi.fn()} fitting={null}>
        <div data-testid='strip' />
      </StripFrame>,
    );
    expect(screen.getByTestId('strip')).toBeInTheDocument();
    expect(document.body).not.toContainHTML('data-strip-instance');
    expect(
      renderToStaticMarkup(
        <StripFrame attach={vi.fn()} fitting={null}>
          <div />
        </StripFrame>,
      ),
    ).not.toContain('<style');
  });

  it('hands a sized container scoped to the fitting instance to the fitting ref', () => {
    const ref = vi.fn<(element: HTMLElement | null) => void>();
    render(
      <StripFrame
        attach={ref}
        fitting={{ hasLayoutRules: true, instance: 'strip-1', styleSheet: '' }}
      >
        <div data-testid='strip' />
      </StripFrame>,
    );
    expect(ref.mock.lastCall?.[0]).toHaveAttribute('data-strip-instance', 'strip-1');
    expect(ref.mock.lastCall?.[0]).toHaveClass('w-full', 'min-w-0', '@container/strip');
  });

  it('wraps its children and the fitting style sheet in the container', () => {
    const ref = vi.fn<(element: HTMLElement | null) => void>();
    render(
      <StripFrame
        attach={ref}
        fitting={{ hasLayoutRules: true, instance: 'strip-1', styleSheet: '.a{color:red}' }}
      >
        <div data-testid='strip' />
      </StripFrame>,
    );
    expect(ref.mock.lastCall?.[0]).toContainElement(screen.getByTestId('strip'));
    expect(ref.mock.lastCall?.[0]).toHaveTextContent('.a{color:red}');
  });
});
