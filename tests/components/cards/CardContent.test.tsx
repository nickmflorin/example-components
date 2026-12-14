import type { FC, HTMLAttributes, ReactNode } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const useReducedMotionMock = vi.hoisted(() => vi.fn<() => boolean | null>(() => false));

vi.mock('motion/react', async importOriginal => {
  const actual = await importOriginal<typeof import('motion/react')>();
  return {
    ...actual,
    AnimatePresence: ({ children }: { readonly children: ReactNode }) => children,
    m: {
      ...actual.m,
      div: ({
        animate: _animate,
        exit: _exit,
        initial,
        transition,
        ...props
      }: HTMLAttributes<HTMLDivElement> & {
        readonly animate?: unknown;
        readonly exit?: unknown;
        readonly inert?: boolean;
        readonly initial?: unknown;
        readonly transition?: unknown;
      }) => (
        <div
          {...props}
          data-initial={JSON.stringify(initial)}
          data-testid='card-region'
          data-transition={JSON.stringify(transition)}
        />
      ),
    },
    useReducedMotion: useReducedMotionMock,
  };
});

vi.mock('@/components/animation/MotionProvider', async importOriginal => ({
  ...(await importOriginal<typeof import('@/components/animation/MotionProvider')>()),
  MotionProvider: ({ children }: { readonly children: ReactNode }) => children,
}));

const { Card } = await import('@/components/cards/Card');
const { CardCollapseButton } = await import('@/components/cards/CardCollapseButton');
const { CardContent } = await import('@/components/cards/CardContent');
const { CardContentDensity } = await import('@/components/cards/constants');

interface TestCardProps {
  readonly isCollapsible?: boolean;
  readonly isInitiallyOpen?: boolean;
  readonly shouldKeepMounted?: boolean;
}

const TestCard: FC<TestCardProps> = ({
  isCollapsible = true,
  isInitiallyOpen,
  shouldKeepMounted,
}) => (
  <Card defaultIsOpen={isInitiallyOpen} isCollapsible={isCollapsible}>
    <CardCollapseButton aria-label='Toggle' />
    <CardContent className='extra-class' shouldKeepMounted={shouldKeepMounted}>
      Body
    </CardContent>
  </Card>
);

describe('CardContent', () => {
  beforeEach(() => {
    useReducedMotionMock.mockReturnValue(false);
  });

  describe('outside a collapsible card', () => {
    it.each([
      ['outside any Card', <CardContent key='bare'>Body</CardContent>],
      [
        'in a card that is not collapsible',
        <Card isCollapsible={false} key='fixed'>
          <CardContent>Body</CardContent>
        </Card>,
      ],
    ])('renders a plain padded content div with no motion %s', (_label, element) => {
      expect.hasAssertions();
      render(element);
      expect(screen.getByText('Body')).toHaveAttribute('data-slot', 'card-content');
      expect(screen.getByText('Body')).toHaveClass(
        'px-(--card-padding-x)',
        'pb-(--card-padding-y)',
      );
      expect(screen.queryByTestId('card-region')).toBeNull();
    });

    it('forwards data-testid to the content div', () => {
      expect.hasAssertions();
      render(
        <Card isCollapsible={false}>
          <CardContent data-testid='body'>Body</CardContent>
        </Card>,
      );
      expect(screen.getByTestId('body')).toHaveAttribute('data-slot', 'card-content');
      expect(screen.getByTestId('body')).toHaveTextContent('Body');
    });

    it('merges the caller className', () => {
      expect.hasAssertions();
      render(<TestCard isCollapsible={false} />);
      expect(screen.getByText('Body')).toHaveClass('extra-class', 'px-(--card-padding-x)');
    });
  });

  describe('in unmounted mode', () => {
    it('is absent when the card starts closed', () => {
      expect.hasAssertions();
      render(<TestCard />);
      expect(screen.queryByText('Body')).toBeNull();
    });

    it('is present when the card starts open', () => {
      expect.hasAssertions();
      render(<TestCard isInitiallyOpen />);
      expect(screen.getByText('Body')).toHaveAttribute('data-slot', 'card-content');
      expect(screen.getByText('Body')).toHaveClass('extra-class');
    });

    it('appears on opening and leaves the page after closing', () => {
      expect.hasAssertions();
      render(<TestCard />);
      fireEvent.click(screen.getByRole('button', { name: 'Toggle' }));
      expect(screen.getByText('Body')).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'Toggle' }));
      expect(screen.queryByText('Body')).toBeNull();
    });

    it("gives its region the id the button's aria-controls names", () => {
      expect.hasAssertions();
      render(<TestCard isInitiallyOpen />);
      const controls = screen.getByRole('button', { name: 'Toggle' }).getAttribute('aria-controls');
      expect(controls).not.toBeNull();
      expect(screen.getByTestId('card-region')).toHaveAttribute('id', controls);
    });
  });

  describe('with shouldKeepMounted', () => {
    it('is always present, and inert only while closed', () => {
      expect.hasAssertions();
      render(<TestCard shouldKeepMounted />);
      expect(screen.getByText('Body')).toBeInTheDocument();
      expect(screen.getByTestId('card-region')).toHaveAttribute('inert');
      fireEvent.click(screen.getByRole('button', { name: 'Toggle' }));
      expect(screen.getByTestId('card-region')).not.toHaveAttribute('inert');
      fireEvent.click(screen.getByRole('button', { name: 'Toggle' }));
      expect(screen.getByTestId('card-region')).toHaveAttribute('inert');
    });

    it("gives its region the id the button's aria-controls names while open", () => {
      expect.hasAssertions();
      render(<TestCard isInitiallyOpen shouldKeepMounted />);
      const controls = screen.getByRole('button', { name: 'Toggle' }).getAttribute('aria-controls');
      expect(controls).not.toBeNull();
      expect(screen.getByTestId('card-region')).toHaveAttribute('id', controls);
    });
  });

  describe('element props', () => {
    it.each([
      [
        'a collapsible card',
        <Card defaultIsOpen isCollapsible key='collapsible'>
          <CardContent aria-label='Details' role='region'>
            Body
          </CardContent>
        </Card>,
      ],
      [
        'a card that is not collapsible',
        <Card isCollapsible={false} key='fixed'>
          <CardContent aria-label='Details' role='region'>
            Body
          </CardContent>
        </Card>,
      ],
    ])('reach the content div in %s', (_label, element) => {
      expect.hasAssertions();
      render(element);
      expect(screen.getByRole('region', { name: 'Details' })).toHaveAttribute(
        'data-slot',
        'card-content',
      );
    });
  });

  describe('density', () => {
    it.each<[string, boolean]>([
      ['a collapsible card', true],
      ['a card that is not collapsible', false],
    ])('adds no top padding without a density in %s', (_label, isCollapsible) => {
      expect.hasAssertions();
      render(
        <Card defaultIsOpen isCollapsible={isCollapsible}>
          <CardContent>Body</CardContent>
        </Card>,
      );
      expect(screen.getByText('Body')).toHaveClass(
        'px-(--card-padding-x)',
        'pb-(--card-padding-y)',
      );
      expect(screen.getByText('Body')).not.toHaveClass('pt-2');
    });

    it.each<[string, boolean]>([
      ['a collapsible card', true],
      ['a card that is not collapsible', false],
    ])(
      'adds the top padding, keeping the rest, for the relaxed density in %s',
      (_label, isCollapsible) => {
        expect.hasAssertions();
        render(
          <Card defaultIsOpen isCollapsible={isCollapsible}>
            <CardContent density={CardContentDensity.Relaxed}>Body</CardContent>
          </Card>,
        );
        expect(screen.getByText('Body')).toHaveClass(
          'pt-2',
          'px-(--card-padding-x)',
          'pb-(--card-padding-y)',
        );
      },
    );
  });

  describe('transition', () => {
    it('is a spring by default', () => {
      expect.hasAssertions();
      render(<TestCard isInitiallyOpen />);
      expect(screen.getByTestId('card-region')).toHaveAttribute(
        'data-transition',
        expect.stringContaining('"type":"spring"'),
      );
    });

    it('is instant when the user prefers reduced motion', () => {
      expect.hasAssertions();
      useReducedMotionMock.mockReturnValue(true);
      render(<TestCard isInitiallyOpen />);
      expect(screen.getByTestId('card-region')).toHaveAttribute(
        'data-transition',
        '{"duration":0}',
      );
    });
  });
});
