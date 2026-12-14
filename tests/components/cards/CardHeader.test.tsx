import type { FC } from 'react';

import { render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { MockInstance } from 'vitest';

import { Card } from '@/components/cards/Card';
import { CardAction } from '@/components/cards/CardAction';
import { CardDescription } from '@/components/cards/CardDescription';
import type { CardHeaderProps } from '@/components/cards/CardHeader';
import { CardHeader } from '@/components/cards/CardHeader';
import { CardTitle } from '@/components/cards/CardTitle';
import { logger } from '@/logger/logger';

interface HeaderInCardProps extends CardHeaderProps {
  readonly isCollapsible?: boolean;
}

const HeaderInCard: FC<HeaderInCardProps> = ({ isCollapsible = true, ...props }) => (
  <Card isCollapsible={isCollapsible}>
    <CardHeader data-testid='header' {...props} />
  </Card>
);

const CallerVariables = { '--card-title-leading': '5rem' };

const header = (): HTMLElement => screen.getByTestId('header');

const countSlot = (slot: string): number => {
  const { innerHTML } = header();
  const { length } = innerHTML.split(`data-slot="${slot}"`);
  return length - 1;
};

describe('CardHeader', () => {
  describe('without a Card', () => {
    it('renders without throwing, with no data-interactive and no collapse button', () => {
      expect.hasAssertions();
      render(<CardHeader data-testid='header' isInteractive title='Plans' />);
      expect(header()).toHaveAttribute('data-slot', 'card-header');
      expect(header()).not.toHaveAttribute('data-interactive');
      expect(screen.queryByRole('button')).toBeNull();
      expect(countSlot('card-action')).toBe(0);
    });

    it('renders its children', () => {
      expect.hasAssertions();
      render(<CardHeader>Header content</CardHeader>);
      expect(screen.getByText('Header content')).toBeInTheDocument();
    });
  });

  describe('title', () => {
    it.each<[string, CardHeaderProps['title']]>([
      ['a string', 'Plans'],
      ['an element', <em key='title'>Plans</em>],
    ])('wraps %s in exactly one h2 card title', (_label, title) => {
      expect.hasAssertions();
      render(<CardHeader title={title} />);
      expect(screen.getAllByRole('heading')).toHaveLength(1);
      expect(screen.getByRole('heading', { level: 2, name: 'Plans' })).toHaveAttribute(
        'data-slot',
        'card-title',
      );
    });

    it('passes a CardTitle element through unwrapped', () => {
      expect.hasAssertions();
      render(<CardHeader title={<CardTitle render={<h3>Plans</h3>}>Plans</CardTitle>} />);
      expect(screen.getAllByRole('heading')).toHaveLength(1);
      expect(screen.getByRole('heading', { level: 3, name: 'Plans' })).toBeInTheDocument();
    });

    it.each<[string, CardHeaderProps['title']]>([
      ['an empty string', ''],
      ['null', null],
      ['undefined', undefined],
    ])('renders nothing for %s', (_label, title) => {
      expect.hasAssertions();
      render(<CardHeader description='About' title={title} />);
      expect(screen.queryByRole('heading')).toBeNull();
      expect(screen.getByText('About')).toBeInTheDocument();
    });

    it('leaves the title column out when the description is empty too', () => {
      expect.hasAssertions();
      render(<CardHeader data-testid='header' description='' title={null} />);
      expect(header()).toBeEmptyDOMElement();
    });
  });

  describe('description', () => {
    it.each<[string, CardHeaderProps['description']]>([
      ['a string', 'About'],
      ['phrasing content', <em key='description'>About</em>],
    ])('wraps %s in one description paragraph', (_label, description) => {
      expect.hasAssertions();
      render(<CardHeader data-testid='header' description={description} />);
      expect(countSlot('card-description')).toBe(1);
      expect(screen.getByText('About')).toBeInTheDocument();
    });

    it('passes a CardDescription element through unwrapped', () => {
      expect.hasAssertions();
      render(
        <CardHeader
          data-testid='header'
          description={<CardDescription className='mine'>About</CardDescription>}
        />,
      );
      expect(countSlot('card-description')).toBe(1);
      expect(screen.getByText('About')).toHaveClass('mine');
    });

    it.each<[string, CardHeaderProps['description']]>([
      ['an empty string', ''],
      ['null', null],
    ])('renders nothing for %s', (_label, description) => {
      expect.hasAssertions();
      render(<CardHeader data-testid='header' description={description} title='Plans' />);
      expect(countSlot('card-description')).toBe(0);
      expect(screen.getByRole('heading', { name: 'Plans' })).toBeInTheDocument();
    });
  });

  describe('actions', () => {
    it('wraps plain nodes in one card action', () => {
      expect.hasAssertions();
      render(<HeaderInCard actions='Edit' collapseButton={null} />);
      expect(countSlot('card-action')).toBe(1);
      expect(screen.getByText('Edit')).toHaveAttribute('data-slot', 'card-action');
    });

    it('keeps a CardAction element with its props and appends the collapse button', () => {
      expect.hasAssertions();
      render(
        <HeaderInCard
          actions={
            <CardAction className='mine' data-testid='row'>
              <button type='button'>Edit</button>
            </CardAction>
          }
          title='Plans'
        />,
      );
      expect(countSlot('card-action')).toBe(1);
      expect(screen.getByTestId('row')).toHaveClass('mine');
      const buttons = within(screen.getByTestId('row')).getAllByRole('button');
      expect(buttons).toHaveLength(2);
      expect(buttons.at(0)).toHaveTextContent('Edit');
      expect(buttons.at(-1)).toHaveAttribute('data-slot', 'card-collapse-button');
    });

    it('renders no actions row without actions and without a collapse button', () => {
      expect.hasAssertions();
      render(<HeaderInCard collapseButton={null} title='Plans' />);
      expect(countSlot('card-action')).toBe(0);
    });

    it('renders no actions row in a card that is not collapsible', () => {
      expect.hasAssertions();
      render(<HeaderInCard isCollapsible={false} title='Plans' />);
      expect(countSlot('card-action')).toBe(0);
    });
  });

  describe('collapse button', () => {
    it('is the default last item of the actions row in a collapsible card', () => {
      expect.hasAssertions();
      render(<HeaderInCard actions={<button type='button'>Edit</button>} title='Plans' />);
      expect(countSlot('card-action')).toBe(1);
      const buttons = screen.getAllByRole('button');
      expect(buttons).toHaveLength(2);
      expect(buttons.at(0)).toHaveTextContent('Edit');
      expect(buttons.at(-1)).toHaveAttribute('data-slot', 'card-collapse-button');
    });

    it('is replaced by a custom collapseButton', () => {
      expect.hasAssertions();
      render(<HeaderInCard collapseButton={<button type='button'>Custom</button>} />);
      expect(screen.getByRole('button', { name: 'Custom' })).toBeInTheDocument();
      expect(countSlot('card-collapse-button')).toBe(0);
    });

    it('is left out with collapseButton={null}', () => {
      expect.hasAssertions();
      render(<HeaderInCard collapseButton={null} title='Plans' />);
      expect(screen.queryByRole('button')).toBeNull();
    });

    it.each<[string, CardHeaderProps['collapseButton']]>([
      ['the default', undefined],
      [
        'a custom one',
        <button key='custom' type='button'>
          Custom
        </button>,
      ],
    ])('is not rendered in a card that is not collapsible, with %s', (_label, collapseButton) => {
      expect.hasAssertions();
      render(<HeaderInCard collapseButton={collapseButton} isCollapsible={false} />);
      expect(screen.queryByRole('button')).toBeNull();
    });
  });

  describe('data-interactive', () => {
    it('is present when interactive and collapsible', () => {
      expect.hasAssertions();
      render(<HeaderInCard isCollapsible isInteractive />);
      expect(header()).toHaveAttribute('data-interactive');
    });

    it.each<[string, boolean, boolean]>([
      ['interactive and not collapsible', true, false],
      ['collapsible and not interactive', false, true],
    ])('is absent when %s', (_label, isInteractive, isCollapsible) => {
      expect.hasAssertions();
      render(<HeaderInCard isCollapsible={isCollapsible} isInteractive={isInteractive} />);
      expect(header()).not.toHaveAttribute('data-interactive');
    });
  });

  describe('size', () => {
    let warn: MockInstance<typeof logger.warn>;

    beforeEach(() => {
      warn = vi.spyOn(logger, 'warn').mockReturnValue(undefined);
    });

    afterEach(() => {
      warn.mockRestore();
    });

    it('defaults to md, with the base text size', () => {
      expect.hasAssertions();
      render(<CardHeader data-testid='header' />);
      expect(header()).toHaveClass('text-base');
    });

    it.each<[string, 'lg' | 'sm', string]>([
      ['sm', 'sm', 'text-sm'],
      ['lg', 'lg', 'text-lg'],
    ])('sets the %s text size', (_label, size, textClass) => {
      expect.hasAssertions();
      render(<CardHeader data-testid='header' size={size} />);
      expect(header()).toHaveClass(textClass);
      expect(header()).not.toHaveClass('text-base');
    });

    it.each<[string, 'lg' | 'md' | 'sm']>([
      ['sm', 'sm'],
      ['md', 'md'],
      ['lg', 'lg'],
    ])('carries the 2rem title line height at size %s', (_label, size) => {
      expect.hasAssertions();
      render(<CardHeader data-testid='header' size={size} />);
      expect(header()).toHaveClass('[--card-title-leading:2rem]');
    });

    it('keeps a caller-set title line height instead of the default', () => {
      expect.hasAssertions();
      render(<CardHeader className='[--card-title-leading:3rem]' data-testid='header' />);
      expect(header()).toHaveClass('[--card-title-leading:3rem]');
      expect(header()).not.toHaveClass('[--card-title-leading:2rem]');
    });

    it('lets an explicit size beat a conflicting text class, and warns', () => {
      expect.hasAssertions();
      render(<CardHeader className='text-xl' data-testid='header' size='sm' />);
      expect(header()).toHaveClass('text-sm');
      expect(header()).not.toHaveClass('text-xl');
      expect(warn).toHaveBeenCalledExactlyOnceWith(
        expect.stringContaining('<CardHeader> dropped "text-xl" from className'),
      );
    });

    it('lets the caller className win when no size is passed', () => {
      expect.hasAssertions();
      render(<CardHeader className='text-xl' data-testid='header' />);
      expect(header()).toHaveClass('text-xl');
      expect(header()).not.toHaveClass('text-base');
      expect(warn).not.toHaveBeenCalled();
    });
  });

  describe('horizontal padding', () => {
    it('reads its horizontal padding from the card padding variable', () => {
      expect.hasAssertions();
      render(<CardHeader data-testid='header' />);
      expect(header()).toHaveClass('px-(--card-padding-x)');
      expect(header()).not.toHaveClass('px-6');
    });
  });

  describe('height and lineHeight', () => {
    it('sets no inline style and carries the default padding variable without either prop', () => {
      expect.hasAssertions();
      render(<CardHeader data-testid='header' />);
      expect(header()).not.toHaveAttribute('style');
      expect(header()).toHaveClass('[--card-header-py:var(--card-padding-y)]');
      expect(header()).toHaveClass('[--card-title-leading:2rem]');
    });

    it.each<[string, number | string, string]>([
      ['a number as pixels', 40, '40px'],
      ['a string as given', '3rem', '3rem'],
    ])('sets the title line from lineHeight alone, given %s', (_label, lineHeight, expected) => {
      expect.hasAssertions();
      render(<CardHeader data-testid='header' lineHeight={lineHeight} />);
      const { style } = header();
      expect(style.getPropertyValue('--card-title-leading')).toBe(expected);
      expect(style.getPropertyValue('--card-header-py')).toBe('');
      expect(style.minHeight).toBe('');
    });

    it.each<[string, number | string, string]>([
      ['a number as pixels', 80, '80px'],
      ['a string as given', '5rem', '5rem'],
    ])('derives the title line from height alone, given %s', (_label, height, expected) => {
      expect.hasAssertions();
      render(<CardHeader data-testid='header' height={height} />);
      const { style } = header();
      expect(style.getPropertyValue('--card-title-leading')).toBe(
        `calc(${expected} - 2 * var(--card-header-py))`,
      );
      expect(style.getPropertyValue('--card-header-py')).toBe('');
      expect(style.minHeight).toBe(expected);
    });

    it.each<[string, CardHeaderProps, [string, string, string]]>([
      ['lineHeight only', { lineHeight: 40 }, ['40px', '', '']],
      ['height only', { height: 80 }, ['calc(80px - 2 * var(--card-header-py))', '', '80px']],
      ['both', { height: 80, lineHeight: 40 }, ['40px', 'calc((80px - 40px) / 2)', '80px']],
    ])('resolves the inline style for %s', (_label, props, [leading, padding, minHeight]) => {
      expect.hasAssertions();
      render(<CardHeader data-testid='header' {...props} />);
      const { style } = header();
      expect(style.getPropertyValue('--card-title-leading')).toBe(leading);
      expect(style.getPropertyValue('--card-header-py')).toBe(padding);
      expect(style.minHeight).toBe(minHeight);
    });

    it('lets a caller style win over a computed custom property and keeps the rest', () => {
      expect.hasAssertions();
      render(
        <CardHeader
          data-testid='header'
          height={80}
          lineHeight={40}
          style={{ ...CallerVariables, minHeight: '10rem' }}
        />,
      );
      const { style } = header();
      expect(style.getPropertyValue('--card-title-leading')).toBe('5rem');
      expect(style.getPropertyValue('--card-header-py')).toBe('calc((80px - 40px) / 2)');
      expect(style.minHeight).toBe('10rem');
    });
  });
});
