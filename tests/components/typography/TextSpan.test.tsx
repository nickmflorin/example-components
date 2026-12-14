import type { ComponentProps, FC } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { TextSpan } from '../../../src/components/typography';

const TestParagraph: FC<ComponentProps<'p'>> = props => <p {...props} />;

describe('TextSpan', () => {
  it('renders the text in a span that carries the className and props', () => {
    render(<TextSpan className='extra' data-testid='text' text='Hello' title='Greeting' />);
    expect(screen.getByTestId('text').tagName).toBe('SPAN');
    expect(screen.getByTestId('text')).toHaveClass('extra');
    expect(screen.getByTestId('text')).toHaveAttribute('title', 'Greeting');
    expect(screen.getByTestId('text')).toHaveTextContent(/^Hello$/);
  });

  it('renders the text inside the child element and keeps the child props', () => {
    render(
      <TextSpan asChild className='extra' data-testid='text' text='Hello'>
        <TestParagraph className='own' role='note' />
      </TextSpan>,
    );
    expect(screen.getByTestId('text').tagName).toBe('P');
    expect(screen.getByRole('note')).toBe(screen.getByTestId('text'));
    expect(screen.getByTestId('text')).toHaveClass('own', 'extra');
    expect(screen.getByTestId('text')).toHaveTextContent(/^Hello$/);
  });

  it.each<[string, boolean, string]>([
    ['by default', false, 'SPAN'],
    ['under asChild', true, 'P'],
  ])('shows the text once and in a single element %s', (_label, asChild, tagName) => {
    render(
      asChild ? (
        <TextSpan asChild data-testid='text' text='Hello'>
          <p />
        </TextSpan>
      ) : (
        <TextSpan data-testid='text' text='Hello' />
      ),
    );
    expect(screen.getAllByText('Hello')).toHaveLength(1);
    expect(screen.getByText('Hello').tagName).toBe(tagName);
    expect(screen.getByText('Hello')).toBe(screen.getByTestId('text'));
  });
});
