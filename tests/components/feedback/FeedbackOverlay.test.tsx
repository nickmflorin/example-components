import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { FeedbackOverlay } from '../../../src/components/feedback';

describe('FeedbackOverlay', () => {
  it('renders its child inside the overlay layer', () => {
    expect.hasAssertions();
    render(
      <FeedbackOverlay data-testid='overlay'>
        <p>Something went wrong</p>
      </FeedbackOverlay>,
    );
    expect(screen.getByTestId('overlay')).toContainElement(
      screen.getByText('Something went wrong'),
    );
  });

  it('marks the layer with the feedback-overlay slot', () => {
    expect.hasAssertions();
    render(
      <FeedbackOverlay data-testid='overlay'>
        <p>Message</p>
      </FeedbackOverlay>,
    );
    expect(screen.getByTestId('overlay')).toHaveAttribute('data-slot', 'feedback-overlay');
  });

  it('covers its positioned parent and centers the child above the content', () => {
    expect.hasAssertions();
    render(
      <FeedbackOverlay data-testid='overlay'>
        <p>Message</p>
      </FeedbackOverlay>,
    );
    expect(screen.getByTestId('overlay')).toHaveClass(
      'absolute',
      'inset-0',
      'z-10',
      'flex',
      'items-center',
      'justify-center',
    );
  });

  it('lets pointer events through the layer and onto the child alone', () => {
    expect.hasAssertions();
    render(
      <FeedbackOverlay data-testid='overlay'>
        <p>Message</p>
      </FeedbackOverlay>,
    );
    expect(screen.getByTestId('overlay')).toHaveClass(
      'pointer-events-none',
      '*:pointer-events-auto',
    );
  });

  it('merges a caller className onto the layer, letting it override the defaults', () => {
    expect.hasAssertions();
    render(
      <FeedbackOverlay className='z-20 custom-overlay' data-testid='overlay'>
        <p>Message</p>
      </FeedbackOverlay>,
    );
    expect(screen.getByTestId('overlay')).toHaveClass(
      'custom-overlay',
      'z-20',
      'pointer-events-none',
    );
    expect(screen.getByTestId('overlay')).not.toHaveClass('z-10');
  });

  it('spreads the rest props onto the layer', () => {
    expect.hasAssertions();
    render(
      <FeedbackOverlay aria-label='Feedback' data-testid='overlay'>
        <p>Message</p>
      </FeedbackOverlay>,
    );
    expect(screen.getByTestId('overlay')).toHaveAttribute('aria-label', 'Feedback');
  });
});
