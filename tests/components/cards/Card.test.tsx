import type { FC } from 'react';
import { createRef } from 'react';

import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type { CardContextValue } from '../../../src/components/cards';

import { Card, CardContent, CardHeader, useCard } from '../../../src/components/cards';

const ForbiddenAttributes = ['defaultIsOpen', 'isCollapsible', 'isOpen', 'onOpenChange'].map(name =>
  name.toLowerCase(),
);

const CallerVariables = { '--card-padding-x': '3rem' };

const CallerYVariables = { '--card-padding-y': '3rem' };

interface CardReaderProps {
  readonly onCard: (card: CardContextValue) => void;
}

const CardReader: FC<CardReaderProps> = ({ onCard }) => {
  const card = useCard();
  onCard(card);
  return (
    <span data-testid='card-reader'>
      {card.contentId}|{String(card.isCollapsible)}
    </span>
  );
};

interface FocusCardProps {
  readonly isInitiallyOpen?: boolean;
  readonly onCard: (card: CardContextValue) => void;
  readonly onOpenChange: (isOpen: boolean) => void;
}

const FocusCard: FC<FocusCardProps> = ({ isInitiallyOpen = true, onCard, onOpenChange }) => (
  <>
    <button type='button'>Outside</button>
    <Card defaultIsOpen={isInitiallyOpen} isCollapsible onOpenChange={onOpenChange}>
      <CardHeader title='Details' />
      <button type='button'>Sibling</button>
      <CardContent>
        <button type='button'>Inner</button>
      </CardContent>
      <CardReader onCard={onCard} />
    </Card>
  </>
);

describe('Card', () => {
  it('renders a div with data-slot card and its children', () => {
    render(<Card data-testid='root'>Body</Card>);
    expect(screen.getByTestId('root')).toHaveAttribute('data-slot', 'card');
    expect(screen.getByTestId('root')).toHaveTextContent('Body');
    expect(screen.getByTestId('root')).toHaveProperty('tagName', 'DIV');
    expect(screen.getByTestId('root')).toHaveClass(
      'border-surface-raised-border',
      'bg-surface-raised',
    );
  });

  it('renders the element passed as render with the children cloned in', () => {
    render(
      <Card data-testid='root' render={<section />}>
        Body
      </Card>,
    );
    expect(screen.getByTestId('root')).toHaveProperty('tagName', 'SECTION');
    expect(screen.getByTestId('root')).toHaveTextContent('Body');
    expect(screen.getByTestId('root')).toHaveAttribute('data-slot', 'card');
  });

  it('merges the caller className last', () => {
    render(
      <Card className='caller-class' data-testid='root'>
        Body
      </Card>,
    );
    expect(screen.getByTestId('root')).toHaveClass('rounded-lg', 'caller-class');
    const { className } = screen.getByTestId('root');
    expect(className.endsWith('caller-class')).toBe(true);
  });

  describe('paddingX', () => {
    it('carries the default padding class and no inline custom property without the prop', () => {
      expect.hasAssertions();
      render(<Card data-testid='root'>Body</Card>);
      const { style } = screen.getByTestId('root');
      expect(screen.getByTestId('root')).toHaveClass('[--card-padding-x:1.5rem]');
      expect(style.getPropertyValue('--card-padding-x')).toBe('');
    });

    it.each<[string, number | string, string]>([
      ['a number as pixels', 20, '20px'],
      ['a string as given', '1rem', '1rem'],
    ])('sets --card-padding-x inline from %s', (_label, paddingX, expected) => {
      expect.hasAssertions();
      render(
        <Card data-testid='root' paddingX={paddingX}>
          Body
        </Card>,
      );
      const { style } = screen.getByTestId('root');
      expect(style.getPropertyValue('--card-padding-x')).toBe(expected);
    });

    it('lets a caller style override it and keeps the rest of the style', () => {
      expect.hasAssertions();
      render(
        <Card data-testid='root' paddingX={20} style={{ ...CallerVariables, color: 'red' }}>
          Body
        </Card>,
      );
      const { style } = screen.getByTestId('root');
      expect(style.getPropertyValue('--card-padding-x')).toBe('3rem');
      expect(style.color).toBe('red');
    });

    it('keeps paddingX off the DOM as an attribute', () => {
      expect.hasAssertions();
      render(
        <Card data-testid='root' paddingX={20}>
          Body
        </Card>,
      );
      expect(screen.getByTestId('root').getAttributeNames()).toStrictEqual(
        expect.not.arrayContaining(['paddingX'.toLowerCase()]),
      );
    });
  });

  describe('paddingY', () => {
    it('carries the default padding class and no inline custom property without the prop', () => {
      expect.hasAssertions();
      render(<Card data-testid='root'>Body</Card>);
      const { style } = screen.getByTestId('root');
      expect(screen.getByTestId('root')).toHaveClass('[--card-padding-y:1rem]');
      expect(style.getPropertyValue('--card-padding-y')).toBe('');
    });

    it.each<[string, number | string, string]>([
      ['a number as pixels', 20, '20px'],
      ['a string as given', '1rem', '1rem'],
    ])('sets --card-padding-y inline from %s', (_label, paddingY, expected) => {
      expect.hasAssertions();
      render(
        <Card data-testid='root' paddingY={paddingY}>
          Body
        </Card>,
      );
      const { style } = screen.getByTestId('root');
      expect(style.getPropertyValue('--card-padding-y')).toBe(expected);
    });

    it('lets a caller style override it and keeps the rest of the style', () => {
      expect.hasAssertions();
      render(
        <Card data-testid='root' paddingY={20} style={{ ...CallerYVariables, color: 'red' }}>
          Body
        </Card>,
      );
      const { style } = screen.getByTestId('root');
      expect(style.getPropertyValue('--card-padding-y')).toBe('3rem');
      expect(style.color).toBe('red');
    });

    it('keeps paddingY off the DOM as an attribute', () => {
      expect.hasAssertions();
      render(
        <Card data-testid='root' paddingY={20}>
          Body
        </Card>,
      );
      expect(screen.getByTestId('root').getAttributeNames()).toStrictEqual(
        expect.not.arrayContaining(['paddingY'.toLowerCase()]),
      );
    });
  });

  it('hands the root element to a caller ref', () => {
    const ref = createRef<HTMLElement>();
    render(
      <Card data-testid='root' ref={ref}>
        Body
      </Card>,
    );
    expect(ref.current).toBe(screen.getByTestId('root'));
  });

  it('keeps the open-state props off the DOM when uncontrolled', () => {
    render(
      <Card data-testid='root' defaultIsOpen isCollapsible onOpenChange={vi.fn()}>
        Body
      </Card>,
    );
    expect(screen.getByTestId('root').getAttributeNames()).toStrictEqual(
      expect.not.arrayContaining(ForbiddenAttributes),
    );
  });

  it('keeps the open-state props off the DOM when controlled', () => {
    render(
      <Card data-testid='root' isCollapsible isOpen onOpenChange={vi.fn()}>
        Body
      </Card>,
    );
    expect(screen.getByTestId('root').getAttributeNames()).toStrictEqual(
      expect.not.arrayContaining(ForbiddenAttributes),
    );
  });

  it('is not collapsible unless isCollapsible is passed', () => {
    render(
      <Card>
        <CardReader onCard={vi.fn()} />
      </Card>,
    );
    expect(screen.getByTestId('card-reader')).toHaveTextContent(/\|false$/);
  });

  it('is collapsible when isCollapsible is passed', () => {
    render(
      <Card isCollapsible>
        <CardReader onCard={vi.fn()} />
      </Card>,
    );
    expect(screen.getByTestId('card-reader')).toHaveTextContent(/\|true$/);
  });

  it('gives each Card its own contentId', () => {
    render(
      <>
        <Card>
          <CardReader onCard={vi.fn()} />
        </Card>
        <Card>
          <CardReader onCard={vi.fn()} />
        </Card>
      </>,
    );
    const [first, second] = screen.getAllByTestId('card-reader');
    expect(first.textContent).not.toBe(second.textContent);
  });

  describe('returning focus to the collapse button on close', () => {
    it(
      'moves focus to the collapse button before onOpenChange(false) when toggle ' +
        'closes the card',
      async () => {
        expect.hasAssertions();
        const user = userEvent.setup();
        const onCard = vi.fn<(card: CardContextValue) => void>();
        const onOpenChange = vi.fn(() => {
          expect(screen.getByRole('button', { name: 'Details' })).toHaveFocus();
        });
        render(<FocusCard onCard={onCard} onOpenChange={onOpenChange} />);
        await user.click(screen.getByRole('button', { name: 'Inner' }));
        const [card] = onCard.mock.lastCall ?? [];
        act(() => card?.toggle());
        expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
      },
    );

    it(
      'moves focus to the collapse button before onOpenChange(false) when ' +
        'setIsOpen(false) closes the card',
      async () => {
        expect.hasAssertions();
        const user = userEvent.setup();
        const onCard = vi.fn<(card: CardContextValue) => void>();
        const onOpenChange = vi.fn(() => {
          expect(screen.getByRole('button', { name: 'Details' })).toHaveFocus();
        });
        render(<FocusCard onCard={onCard} onOpenChange={onOpenChange} />);
        await user.click(screen.getByRole('button', { name: 'Inner' }));
        const [card] = onCard.mock.lastCall ?? [];
        act(() => card?.setIsOpen(false));
        expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
      },
    );

    it('moves nothing when the card closes while focus is outside it', async () => {
      expect.hasAssertions();
      const user = userEvent.setup();
      const onCard = vi.fn<(card: CardContextValue) => void>();
      const onOpenChange = vi.fn();
      render(<FocusCard onCard={onCard} onOpenChange={onOpenChange} />);
      await user.click(screen.getByRole('button', { name: 'Outside' }));
      const [card] = onCard.mock.lastCall ?? [];
      act(() => card?.toggle());
      expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
      expect(screen.getByRole('button', { name: 'Outside' })).toHaveFocus();
    });

    it('moves nothing when setIsOpen(true) opens the card', async () => {
      expect.hasAssertions();
      const user = userEvent.setup();
      const onCard = vi.fn<(card: CardContextValue) => void>();
      const onOpenChange = vi.fn();
      render(<FocusCard isInitiallyOpen={false} onCard={onCard} onOpenChange={onOpenChange} />);
      await user.click(screen.getByRole('button', { name: 'Sibling' }));
      const [card] = onCard.mock.lastCall ?? [];
      act(() => card?.setIsOpen(true));
      expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
      expect(screen.getByRole('button', { name: 'Sibling' })).toHaveFocus();
    });
  });
});
