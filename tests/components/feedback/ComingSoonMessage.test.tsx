import type { ComponentProps, FC } from 'react';

import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ComingSoonMessage } from '../../../src/components/feedback';

const TitleHeading: FC<ComponentProps<'h2'>> = ({ children, ...props }) => (
  <h2 {...props}>{children}</h2>
);

const TitleSubheading: FC<ComponentProps<'h3'>> = ({ children, ...props }) => (
  <h3 {...props}>{children}</h3>
);

describe('ComingSoonMessage', () => {
  describe('title', () => {
    it('names the message by a string title, drawn with the title styles', () => {
      expect.hasAssertions();
      render(<ComingSoonMessage title='Goals: coming soon' />);
      expect(screen.getByRole('status', { name: 'Goals: coming soon' })).toBeInTheDocument();
      expect(screen.getByText('Goals: coming soon')).toHaveClass('font-semibold');
    });

    it('draws a node title inside the title element, which gives it the title styles', () => {
      expect.hasAssertions();
      render(
        <ComingSoonMessage
          renderTitle={<TitleHeading />}
          title={
            <>
              <span data-testid='label'>Goals</span>
              <span>: coming soon</span>
            </>
          }
        />,
      );
      const title = screen.getByRole('heading', { name: /^Goals\s*:\s*coming soon$/ });
      expect(title).toHaveClass('font-semibold');
      expect(within(title).getByTestId('label')).toBeInTheDocument();
    });

    it('wraps the title once, so a heading render is not nested in a second title', () => {
      expect.hasAssertions();
      render(<ComingSoonMessage renderTitle={<TitleHeading />} title='Goals: coming soon' />);
      expect(screen.getAllByRole('heading')).toHaveLength(1);
    });

    it('draws the title as the element renderTitle names', () => {
      expect.hasAssertions();
      render(
        <ComingSoonMessage
          renderTitle={<TitleSubheading className='custom-title' />}
          title='Goals'
        />,
      );
      expect(screen.getByRole('heading', { level: 3, name: 'Goals' })).toHaveClass(
        'custom-title',
        'font-semibold',
      );
    });
  });

  describe('description', () => {
    it('draws the description beneath the title, with the description styles', () => {
      expect.hasAssertions();
      render(<ComingSoonMessage description='On its way.' title='Goals' />);
      expect(screen.getByText('On its way.')).toHaveClass('text-muted-foreground');
    });

    it('draws no description when none is given', () => {
      expect.hasAssertions();
      render(<ComingSoonMessage data-testid='message' title='Goals' />);
      expect(screen.getByTestId('message')).toHaveTextContent(/^Goals$/);
    });
  });

  describe('defaults', () => {
    it('announces as an info status, which a caller status overrides', () => {
      expect.hasAssertions();
      render(<ComingSoonMessage status='error' title='Goals' />);
      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.queryByRole('status')).toBeNull();
    });

    it('keeps the title neutral rather than tinted by the status', () => {
      expect.hasAssertions();
      render(<ComingSoonMessage title='Goals' />);
      expect(screen.getByText('Goals')).not.toHaveClass('text-info-title');
    });

    it('lets a caller tone tint the title by the status', () => {
      expect.hasAssertions();
      render(<ComingSoonMessage title='Goals' tone='status' />);
      expect(screen.getByText('Goals')).toHaveClass('text-info-title');
    });

    it('draws the ghost variant, with no card surface', () => {
      expect.hasAssertions();
      render(<ComingSoonMessage data-testid='message' title='Goals' />);
      expect(screen.getByTestId('message')).not.toHaveClass('border');
    });

    it('lets a caller variant draw the card surface', () => {
      expect.hasAssertions();
      render(<ComingSoonMessage data-testid='message' title='Goals' variant='card' />);
      expect(screen.getByTestId('message')).toHaveClass('border');
    });

    it('draws a caller icon in the badge', () => {
      expect.hasAssertions();
      render(<ComingSoonMessage icon={<svg data-testid='custom-icon' />} title='Goals' />);
      expect(screen.getByTestId('custom-icon')).toBeInTheDocument();
    });
  });

  describe('root', () => {
    it('spreads the rest props and merges the className onto the root', () => {
      expect.hasAssertions();
      render(<ComingSoonMessage className='custom-root' data-testid='message' title='Goals' />);
      expect(screen.getByTestId('message')).toHaveClass('custom-root');
    });

    it('marks the root with the coming-soon-message slot', () => {
      expect.hasAssertions();
      render(<ComingSoonMessage data-testid='message' title='Goals' />);
      expect(screen.getByTestId('message')).toHaveAttribute('data-slot', 'coming-soon-message');
    });
  });
});
