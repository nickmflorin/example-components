import type { ComponentProps, FC } from 'react';
import { createElement, Fragment } from 'react';

import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { Plug } from 'lucide-react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Status } from '../../../../appearance/enums';
import type {
  UserMessageAlignment,
  UserMessageDensity,
  UserMessageVariant,
} from '../../user-message/types';
import type { UserMessageProps } from '../../user-message/UserMessage';

import { UserMessageQueueProvider } from '../../queue/UserMessageQueueProvider';
import { UserMessage } from '../../user-message/UserMessage';
import { UserMessageActions } from '../../user-message/UserMessageActions';
import { UserMessageDescription } from '../../user-message/UserMessageDescription';
import { UserMessageIcon } from '../../user-message/UserMessageIcon';
import { UserMessageTitle } from '../../user-message/UserMessageTitle';

const Title = "Session couldn't start";

const Description = "We couldn't connect you to Gabrielle just now.";

const AutoCloseDelayMs = 1000;

const ToneRows: readonly [`${Status}`, string, string, string, 'alert' | 'status'][] = [
  ['empty', 'text-empty-title', 'border-empty-muted', 'from-empty-faint', 'status'],
  ['error', 'text-error-title', 'border-error-muted', 'from-error-faint', 'alert'],
  ['info', 'text-info-title', 'border-info-muted', 'from-info-faint', 'status'],
  ['success', 'text-success-title', 'border-success-muted', 'from-success-faint', 'status'],
  ['warning', 'text-warning-title', 'border-warning-muted', 'from-warning-faint', 'alert'],
];

const TestUserMessage: FC<UserMessageProps> = props => (
  <div data-testid='host'>
    <UserMessage {...props} />
  </div>
);

const TestHeading: FC<ComponentProps<'h3'>> = ({ children, ...props }) => (
  <h3 {...props}>{children}</h3>
);

const TestLeftUserMessage: FC = () => (
  <UserMessage
    actions={<button type='button'>Start anyway</button>}
    alignment='left'
    data-testid='message'
    density='md'
    status='warning'
    title={Title}
  >
    {Description}
  </UserMessage>
);

describe('UserMessage', () => {
  describe('deciding whether it renders at all', () => {
    it.each<[string, UserMessageProps]>([
      ['nothing at all', {}],
      ['an empty title', { title: '' }],
      ['a whitespace-only title', { title: '   ' }],
      ['a null title', { title: null }],
      ['a false title', { title: false }],
      ['an empty fragment as the title', { title: createElement(Fragment) }],
      ['whitespace-only children', { children: '   ' }],
      [
        'a fragment of a blank string as the children',
        { children: createElement(Fragment, null, ' ') },
      ],
      ['a blank title and blank children together', { children: ' ', title: ' ' }],
      ['an icon alone', { icon: <svg data-testid='glyph' /> }],
      ['actions alone', { actions: <button type='button'>Try again</button> }],
      ['a status alone', { status: 'error' }],
      ['a close button alone', { isClosable: true }],
      ['a full view alone', { isFullView: true }],
    ])('renders nothing when it is given %s', (_label, props) => {
      render(<TestUserMessage {...props} />);
      expect(screen.getByTestId('host')).toBeEmptyDOMElement();
    });

    it('renders a title alone as a paragraph that names the region, not as a heading', () => {
      render(<UserMessage title={Title} />);
      expect(screen.getByRole('paragraph')).toHaveTextContent(Title);
      expect(screen.queryByRole('heading')).toBeNull();
      expect(screen.getByRole('status', { name: Title })).toBeInTheDocument();
    });

    it('renders the title as the element it is handed, still naming the region', () => {
      render(<UserMessage renderTitle={<TestHeading />} title={Title} />);
      expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(Title);
      expect(screen.getByRole('status', { name: Title })).toBeInTheDocument();
    });

    it('renders children alone as the description, with no heading', () => {
      render(<UserMessage>{Description}</UserMessage>);
      expect(screen.queryByRole('heading')).toBeNull();
      expect(screen.getByRole('paragraph')).toHaveTextContent(Description);
    });

    it('renders the title above the description', () => {
      render(<UserMessage title={Title}>{Description}</UserMessage>);
      expect(
        screen.getByText(Title).compareDocumentPosition(screen.getByText(Description)) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    });
  });

  describe('wrapping its slots', () => {
    it('leaves a title that is already the part alone rather than nesting a second one', () => {
      render(<UserMessage title={<UserMessageTitle>{Title}</UserMessageTitle>} />);
      expect(screen.getAllByRole('paragraph')).toHaveLength(1);
    });

    it('leaves a description that is already the part alone', () => {
      render(
        <UserMessage>
          <UserMessageDescription>{Description}</UserMessageDescription>
        </UserMessage>,
      );
      expect(screen.getAllByRole('paragraph')).toHaveLength(1);
    });

    it('leaves actions that are already the part alone', () => {
      render(
        <UserMessage
          actions={
            <UserMessageActions data-testid='actions'>
              <button type='button'>Try again</button>
            </UserMessageActions>
          }
          title={Title}
        />,
      );
      const containers = within(screen.getByRole('status')).getAllByRole('generic');
      expect(containers).toHaveLength(3);
      expect(containers.at(-1)).toBe(screen.getByTestId('actions'));
    });

    it('wraps bare actions in the actions row', () => {
      render(<UserMessage actions={<button type='button'>Try again</button>} title={Title} />);
      const containers = within(screen.getByRole('status')).getAllByRole('generic');
      expect(containers).toHaveLength(3);
      expect(containers.at(-1)).toHaveClass('flex-wrap', 'justify-center');
      expect(containers.at(-1)).toContainElement(screen.getByRole('button', { name: 'Try again' }));
    });

    it.each<[string, string | undefined]>([
      ['the id the message hands down', undefined],
      ['an id of its own', 'own-title'],
    ])('names the region by a title the caller already wrapped, under %s', (_label, id) => {
      render(<UserMessage title={<UserMessageTitle id={id}>{Title}</UserMessageTitle>} />);
      expect(screen.getByRole('status', { name: Title })).toBeInTheDocument();
    });

    it('draws no name from a title the part cannot vouch for', () => {
      render(<UserMessage title={<h2>{Title}</h2>} />);
      expect(screen.getByRole('status')).not.toHaveAttribute('aria-labelledby');
    });
  });

  describe('the icon', () => {
    it.each<[`${Status}`, string]>([
      ['empty', 'lucide-ghost'],
      ['error', 'lucide-unplug'],
      ['info', 'lucide-lightbulb'],
      ['success', 'lucide-check'],
      ['warning', 'lucide-siren'],
    ])('defaults the %s glyph from the status', (status, glyph) => {
      render(<UserMessage data-testid='message' status={status} title={Title} />);
      expect(screen.getByTestId('message')).toContainHTML(glyph);
    });

    it('shows the icon it is given in place of the status glyph', () => {
      render(
        <UserMessage
          data-testid='message'
          icon={<svg data-testid='plug' />}
          status='error'
          title={Title}
        />,
      );
      expect(screen.getByTestId('plug')).toBeInTheDocument();
      expect(screen.getByTestId('message')).not.toContainHTML('lucide-unplug');
    });

    it('circles the glyph unless told to leave it bare', () => {
      render(
        <>
          <UserMessage data-testid='circled' status='error' title={Title} />
          <UserMessage data-testid='bare' isIconCircled={false} status='error' title={Title} />
        </>,
      );
      expect(screen.getByTestId('circled')).toContainHTML('bg-error-subtle');
      expect(screen.getByTestId('bare')).not.toContainHTML('bg-error-subtle');
      expect(screen.getByTestId('bare')).toContainHTML('text-error-vivid');
    });

    it('draws no icon when the icon is null, whatever the status', () => {
      render(<UserMessage data-testid='message' icon={null} status='error' title={Title} />);
      expect(screen.getByTestId('message')).not.toContainHTML('lucide');
    });

    it('draws no icon with neither an icon nor a status', () => {
      render(<UserMessage data-testid='message' title={Title} />);
      expect(screen.getByTestId('message')).not.toContainHTML('lucide');
    });

    it('leaves an icon that is already the part alone', () => {
      render(
        <UserMessage
          data-testid='message'
          icon={<UserMessageIcon data-testid='badge' status='success' />}
          status='error'
          title={Title}
        />,
      );
      expect(screen.getByTestId('badge')).toContainHTML('lucide-circle-check');
      expect(screen.getByTestId('message')).not.toContainHTML('lucide-unplug');
    });
  });

  describe('the live-region role', () => {
    it.each<[string, Pick<UserMessageProps, 'status'>, 'alert' | 'status']>([
      ['no status', {}, 'status'],
      ['an error', { status: 'error' }, 'alert'],
      ['a warning', { status: 'warning' }, 'alert'],
      ['an info', { status: 'info' }, 'status'],
      ['a success', { status: 'success' }, 'status'],
      ['an empty', { status: 'empty' }, 'status'],
    ])('announces %s as a %s', (_label, props, role) => {
      render(<UserMessage {...props} title={Title} />);
      expect(screen.getByRole(role, { name: Title })).toBeInTheDocument();
    });

    it('takes the role the caller passes over the one its status implies', () => {
      render(<UserMessage role='region' status='error' title={Title} />);
      expect(screen.queryByRole('alert')).toBeNull();
      expect(screen.getByRole('region', { name: Title })).toBeInTheDocument();
    });
  });

  describe('closing by hand', () => {
    it('draws no close button unless it is closable', () => {
      render(<UserMessage title={Title} />);
      expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
    });

    it('closes when its close button is pressed, and tells the caller', () => {
      const onClose = vi.fn();
      render(<TestUserMessage isClosable onClose={onClose} title={Title} />);
      fireEvent.click(screen.getByRole('button', { name: 'Close' }));
      expect(screen.getByTestId('host')).toBeEmptyDOMElement();
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('closes with no handler to tell', () => {
      render(<TestUserMessage isClosable title={Title} />);
      fireEvent.click(screen.getByRole('button', { name: 'Close' }));
      expect(screen.getByTestId('host')).toBeEmptyDOMElement();
    });

    it('opens again once closed when a new occurrence begins', () => {
      const { rerender } = render(<TestUserMessage isClosable occurrence={1} title={Title} />);
      fireEvent.click(screen.getByRole('button', { name: 'Close' }));
      rerender(<TestUserMessage isClosable occurrence={2} title={Title} />);
      expect(screen.getByText(Title)).toBeInTheDocument();
    });

    it('stays closed when it re-renders with the same occurrence', () => {
      const { rerender } = render(<TestUserMessage isClosable occurrence={1} title={Title} />);
      fireEvent.click(screen.getByRole('button', { name: 'Close' }));
      rerender(<TestUserMessage isClosable occurrence={1} title={Title} />);
      expect(screen.getByTestId('host')).toBeEmptyDOMElement();
    });

    it('names the close button with the label it is given', () => {
      render(<UserMessage closeLabel='Dismiss' isClosable title={Title} />);
      expect(screen.getByRole('button', { name: 'Dismiss' })).toBeInTheDocument();
    });
  });

  describe('closing on a delay', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('closes once the delay has passed, and tells the caller', () => {
      const onClose = vi.fn();
      render(<TestUserMessage autoCloseDelay={AutoCloseDelayMs} onClose={onClose} title={Title} />);
      act(() => {
        vi.advanceTimersByTime(AutoCloseDelayMs - 1);
      });
      expect(screen.getByRole('status')).toBeInTheDocument();
      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(screen.getByTestId('host')).toBeEmptyDOMElement();
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('stays open indefinitely with no delay', () => {
      const onClose = vi.fn();
      render(<UserMessage onClose={onClose} title={Title} />);
      expect(vi.getTimerCount()).toBe(0);
      expect(onClose).not.toHaveBeenCalled();
    });

    it('arms no timer while it has nothing to show', () => {
      render(<UserMessage autoCloseDelay={AutoCloseDelayMs} />);
      expect(vi.getTimerCount()).toBe(0);
    });

    it('clears its timer when it unmounts', () => {
      const onClose = vi.fn();
      const { unmount } = render(
        <UserMessage autoCloseDelay={AutoCloseDelayMs} onClose={onClose} title={Title} />,
      );
      unmount();
      expect(vi.getTimerCount()).toBe(0);
      act(() => {
        vi.advanceTimersByTime(AutoCloseDelayMs);
      });
      expect(onClose).not.toHaveBeenCalled();
    });

    it('clears its timer once it has been closed by hand', () => {
      const onClose = vi.fn();
      render(
        <UserMessage
          autoCloseDelay={AutoCloseDelayMs}
          isClosable
          onClose={onClose}
          title={Title}
        />,
      );
      fireEvent.click(screen.getByRole('button', { name: 'Close' }));
      act(() => {
        vi.advanceTimersByTime(AutoCloseDelayMs);
      });
      expect(vi.getTimerCount()).toBe(0);
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('keeps its timer running when it re-renders with a new close handler', () => {
      const onClose = vi.fn();
      const { rerender } = render(
        <TestUserMessage autoCloseDelay={AutoCloseDelayMs} onClose={vi.fn()} title={Title} />,
      );
      act(() => {
        vi.advanceTimersByTime(AutoCloseDelayMs / 2);
      });
      rerender(
        <TestUserMessage autoCloseDelay={AutoCloseDelayMs} onClose={onClose} title={Title} />,
      );
      act(() => {
        vi.advanceTimersByTime(AutoCloseDelayMs / 2);
      });
      expect(screen.getByTestId('host')).toBeEmptyDOMElement();
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('restarts its timer when the delay changes', () => {
      const { rerender } = render(
        <TestUserMessage autoCloseDelay={AutoCloseDelayMs} title={Title} />,
      );
      act(() => {
        vi.advanceTimersByTime(AutoCloseDelayMs / 2);
      });
      rerender(<TestUserMessage autoCloseDelay={AutoCloseDelayMs * 2} title={Title} />);
      act(() => {
        vi.advanceTimersByTime(AutoCloseDelayMs);
      });
      expect(screen.getByRole('status')).toBeInTheDocument();
      act(() => {
        vi.advanceTimersByTime(AutoCloseDelayMs);
      });
      expect(screen.getByTestId('host')).toBeEmptyDOMElement();
    });
  });

  describe('choosing its surface and its placement', () => {
    it.each<[UserMessageVariant, string[], string[]]>([
      ['card', ['rounded-xl', 'border', 'bg-card/80', 'p-5'], []],
      ['ghost', [], ['rounded-xl', 'border', 'bg-card/80', 'p-5']],
    ])('draws the %s surface', (variant, present, absent) => {
      render(<UserMessage data-testid='message' density='md' title={Title} variant={variant} />);
      const message = screen.getByTestId('message');
      expect(message).toHaveClass('flex-col', ...present);
      for (const name of absent) {
        expect(message).not.toHaveClass(name);
      }
    });

    it('sits directly in its parent at a fixed size when it is not a full view', () => {
      render(<TestUserMessage data-testid='message' density='md' title={Title} />);
      const first = within(screen.getByTestId('host')).getAllByRole('generic').at(0);
      expect(screen.getByTestId('message')).toContainElement(first ?? null);
    });

    it('measures the width it is given through a container of its own when responsive', () => {
      render(<TestUserMessage data-testid='message' title={Title} />);
      const region = within(screen.getByTestId('host')).getAllByRole('generic').at(0);
      expect(region).toHaveClass('@container/user-message', 'w-full');
      expect(region).toContainElement(screen.getByTestId('message'));
    });

    it('centres its capped frame in the responsive container when center-aligned', () => {
      render(<TestUserMessage alignment='center' data-testid='message' title={Title} />);
      const region = within(screen.getByTestId('host')).getAllByRole('generic').at(0);
      expect(region).toHaveClass('@container/user-message', 'flex', 'justify-center');
    });

    it('leaves the responsive container a plain block when left-aligned', () => {
      render(<TestUserMessage alignment='left' data-testid='message' title={Title} />);
      const region = within(screen.getByTestId('host')).getAllByRole('generic').at(0);
      expect(region).toHaveClass('@container/user-message', 'w-full');
      expect(region).not.toHaveClass('flex');
      expect(region).not.toHaveClass('justify-center');
    });

    it('renders no responsive container at a fixed density', () => {
      render(<TestUserMessage data-testid='message' density='sm' title={Title} />);
      const generics = within(screen.getByTestId('host')).getAllByRole('generic');
      expect(screen.getByTestId('host')).toContainElement(screen.getByTestId('message'));
      expect(
        generics.filter(element => element.classList.contains('@container/user-message')),
      ).toStrictEqual([]);
    });

    it('fills its region and centres itself in it as a full view, keeping its props', () => {
      render(<TestUserMessage data-testid='message' id='lane-empty' isFullView title={Title} />);
      const message = screen.getByTestId('message');
      const region = within(screen.getByTestId('host')).getAllByRole('generic').at(0);
      expect(message).toHaveAttribute('id', 'lane-empty');
      expect(message).toHaveAttribute('role', 'status');
      expect(region).toHaveClass(
        'h-full',
        'min-h-fit',
        'w-full',
        'grow',
        'items-center-safe',
        'justify-center-safe',
      );
      expect(region).toContainElement(message);
    });

    it.each<[string, UserMessageDensity, boolean]>([
      ['measures the width of a responsive full view', 'responsive', true],
      ['measures nothing in a full view at a fixed size', 'md', false],
    ])('%s', (_label, density, isContainer) => {
      render(<TestUserMessage density={density} isFullView title={Title} />);
      const region = within(screen.getByTestId('host')).getAllByRole('generic').at(0);
      expect(region?.classList.contains('@container/user-message')).toBe(isContainer);
      expect(region).not.toHaveClass('[container-type:size]');
    });
  });

  describe('choosing its alignment', () => {
    it.each<[UserMessageAlignment, string[], string[]]>([
      ['center', ['flex-col', 'items-center'], ['grid', 'items-start']],
      ['left', ['grid', 'items-start'], ['flex-col', 'items-center']],
    ])('lays out a %s message', (alignment, present, absent) => {
      render(<UserMessage alignment={alignment} data-testid='message' title={Title} />);
      const message = screen.getByTestId('message');
      expect(message).toHaveClass(...present);
      for (const name of absent) {
        expect(message).not.toHaveClass(name);
      }
    });

    it.each<[UserMessageAlignment, string]>([
      ['center', 'text-center'],
      ['left', 'text-left'],
    ])('aligns the text of a %s message', (alignment, text) => {
      render(
        <UserMessage alignment={alignment} title={Title}>
          {Description}
        </UserMessage>,
      );
      expect(screen.getByText(Title)).toHaveClass(text);
      expect(screen.getByText(Description)).toHaveClass(text);
    });

    it('sets the badge and the title in a first row', () => {
      render(<TestLeftUserMessage />);
      const [badge, titleCell] = within(screen.getByTestId('message')).getAllByRole('generic');
      expect(badge).toHaveClass('col-start-1', 'row-start-1', 'me-3');
      expect(titleCell).toHaveClass('col-start-2', 'row-start-1');
      expect(titleCell).toContainElement(screen.getByText(Title));
    });

    it('sets the description and actions in a row beneath the title', () => {
      render(<TestLeftUserMessage />);
      const rest = within(screen.getByTestId('message')).getAllByRole('generic').at(2);
      expect(rest).toHaveClass('col-start-2');
      expect(rest).toContainElement(screen.getByText(Description));
      expect(rest).toContainElement(screen.getByRole('button', { name: 'Start anyway' }));
      expect(rest).not.toContainElement(screen.getByText(Title));
    });

    it('draws no badge cell and no title cell for a left-aligned message with neither', () => {
      render(
        <UserMessage alignment='left' data-testid='message'>
          {Description}
        </UserMessage>,
      );
      const cells = within(screen.getByTestId('message')).getAllByRole('generic');
      expect(cells.at(0)).toHaveClass('col-start-2');
      expect(cells.at(0)).toContainElement(screen.getByRole('paragraph'));
      expect(screen.getByTestId('message')).not.toContainHTML('row-start-1');
    });

    it('draws no row beneath the title of a left-aligned message with nothing to put there', () => {
      render(<UserMessage alignment='left' data-testid='message' title={Title} />);
      expect(within(screen.getByTestId('message')).getAllByRole('generic')).toHaveLength(1);
    });

    it.each<[UserMessageDensity, readonly string[]]>([
      ['sm', ['px-6']],
      ['md', ['px-8']],
      ['lg', ['px-8']],
      ['responsive', ['px-6', 'user-message-md:px-8']],
    ])(
      'keeps the text of a closable centred %s message as clear as its close button is wide',
      (density, clearance) => {
        render(<UserMessage data-testid='message' density={density} isClosable title={Title} />);
        const column = within(screen.getByTestId('message')).getAllByRole('generic').at(0);
        expect(column).toHaveClass(...clearance);
        expect(screen.getByRole('button', { name: 'Close' })).toHaveClass('absolute');
      },
    );

    it('keeps the body of a closable left-aligned message clear when it opens the message', () => {
      render(
        <UserMessage alignment='left' data-testid='message' density='sm' isClosable>
          {Description}
        </UserMessage>,
      );
      const bodyCell = within(screen.getByTestId('message')).getAllByRole('generic').at(0);
      expect(bodyCell).toHaveClass('me-8');
    });

    it("sets a left-aligned message's close button in its corner, clear of the title", () => {
      render(
        <UserMessage
          alignment='left'
          data-testid='message'
          density='md'
          isClosable
          title={Title}
        />,
      );
      const titleCell = within(screen.getByTestId('message')).getAllByRole('generic').at(0);
      expect(screen.getByRole('button', { name: 'Close' })).toHaveClass(
        'absolute',
        'end-3',
        'top-3',
      );
      expect(titleCell).toHaveClass('me-10');
    });

    it('sets the close button of a message with no surface in the very corner', () => {
      render(<UserMessage alignment='left' isClosable title={Title} variant='ghost' />);
      expect(screen.getByRole('button', { name: 'Close' })).toHaveClass(
        'absolute',
        'end-0',
        'top-0',
      );
    });

    it("sets a left-aligned message's eyebrow above its title, with the badge on the title", () => {
      render(
        <UserMessage
          alignment='left'
          data-testid='message'
          eyebrow='Items · Just now'
          isClosable
          status='error'
          title={Title}
        />,
      );
      const cells = within(screen.getByTestId('message')).getAllByRole('generic');
      const titleCell = cells.find(cell => within(cell).queryByText(Title) !== null);
      expect(cells.at(0)).toHaveClass('col-start-2', 'row-start-1');
      expect(cells.at(0)).toHaveTextContent('Items · Just now');
      expect(cells.at(1)).toHaveClass('col-start-1', 'row-start-2');
      expect(titleCell).toHaveClass('col-start-2', 'row-start-2');
    });

    it("sets a centred message's eyebrow above its title", () => {
      render(<UserMessage eyebrow={<span data-testid='eyebrow'>Items</span>} title={Title} />);
      const eyebrow = screen.getByTestId('eyebrow');
      expect(eyebrow.compareDocumentPosition(screen.getByText(Title))).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      );
    });

    it('draws no scope where the message is written', () => {
      render(<UserMessage scope='Items' title={Title} />);
      expect(screen.queryByText('Items')).not.toBeInTheDocument();
    });

    it("sets a left-aligned message's badge on the title's first line", () => {
      render(<UserMessage alignment='left' data-testid='badge-host' status='info' title={Title} />);
      expect(screen.getByTestId('badge-host')).toContainHTML('h-[1lh]');
    });

    it('draws a left-aligned ghost with no surface, filling its region as a full view', () => {
      render(
        <TestUserMessage
          alignment='left'
          data-testid='message'
          isFullView
          title={Title}
          variant='ghost'
        />,
      );
      const message = screen.getByTestId('message');
      expect(message).toHaveClass('grid');
      for (const name of ['rounded-xl', 'border', 'bg-card/80', 'p-5']) {
        expect(message).not.toHaveClass(name);
      }
      const region = within(screen.getByTestId('host')).getAllByRole('generic').at(0);
      expect(region).toHaveClass('h-full', 'w-full', 'items-center-safe');
      expect(region).toContainElement(message);
    });
  });

  describe('choosing its density', () => {
    it.each<[UserMessageDensity, string[], string, string]>([
      ['sm', ['max-w-sm', 'gap-2.5', 'rounded-lg', 'p-3'], 'h-8', 'text-sm'],
      ['md', ['max-w-md', 'gap-3', 'rounded-xl', 'p-5'], 'h-11', 'text-base'],
      ['lg', ['max-w-lg', 'gap-4', 'rounded-2xl', 'p-8'], 'h-14', 'text-lg'],
    ])('draws a %s card at its size', (density, frame, badgeSize, titleSize) => {
      render(
        <UserMessage
          data-testid='message'
          density={density}
          icon={<UserMessageIcon data-testid='badge' isCircled status='warning' />}
          title={Title}
        />,
      );
      expect(screen.getByTestId('message')).toHaveClass(...frame);
      expect(screen.getByTestId('badge')).toHaveClass(badgeSize);
      expect(screen.getByText(Title)).toHaveClass(titleSize);
    });

    it.each<[UserMessageDensity, string]>([
      ['sm', 'end-2'],
      ['md', 'end-3'],
      ['lg', 'end-4'],
    ])('sets the close button into the corner of a %s message', (density, offset) => {
      render(<UserMessage density={density} isClosable title={Title} />);
      expect(screen.getByRole('button', { name: 'Close' })).toHaveClass('absolute', offset);
    });

    it('leaves a title that is already the part alone, at the message size', () => {
      render(<UserMessage density='sm' title={<UserMessageTitle>{Title}</UserMessageTitle>} />);
      expect(screen.getAllByRole('paragraph')).toHaveLength(1);
      expect(screen.getByText(Title)).toHaveClass('text-sm', 'font-semibold');
    });

    it('draws a responsive card at the smallest size, stepping up with its container', () => {
      render(
        <UserMessage
          data-testid='message'
          icon={<UserMessageIcon data-testid='badge' isCircled status='warning' />}
          isClosable
          title={Title}
        />,
      );
      expect(screen.getByTestId('message')).toHaveClass(
        'p-3',
        'user-message-md:p-5',
        'user-message-lg:p-8',
      );
      expect(screen.getByTestId('badge')).toHaveClass('h-8', 'user-message-md:h-11');
      expect(screen.getByText(Title)).toHaveClass('text-sm', 'user-message-lg:text-lg');
      expect(screen.getByRole('button', { name: 'Close' })).toHaveClass(
        'end-2',
        'user-message-md:end-3',
      );
    });

    it('draws a part at its own size where it names one', () => {
      render(
        <UserMessage
          density='sm'
          title={<UserMessageTitle density='lg'>{Title}</UserMessageTitle>}
        />,
      );
      expect(screen.getByText(Title)).toHaveClass('text-lg');
    });
  });

  describe('choosing its tone', () => {
    it.each(ToneRows)(
      'colours the title, border and background of a %s card',
      (status, title, border, background) => {
        render(<UserMessage data-testid='message' status={status} title={Title} />);
        expect(screen.getByText(Title)).toHaveClass(title);
        expect(screen.getByTestId('message')).toHaveClass(border, background, 'bg-card/80');
      },
    );

    it.each(ToneRows)('leaves a neutral %s card bare', (...row) => {
      const [status, title, border, background, role] = row;
      render(
        <UserMessage
          icon={<UserMessageIcon data-testid='badge' isCircled status={status} />}
          status={status}
          title={Title}
          tone='neutral'
        />,
      );
      const message = screen.getByRole(role, { name: Title });
      expect(screen.getByText(Title)).not.toHaveClass(title);
      expect(message).not.toHaveClass(border);
      expect(message).not.toHaveClass(background);
      expect(screen.getByTestId('badge')).toHaveClass('bg-muted');
      expect(screen.getByTestId('badge')).toContainHTML('lucide');
    });

    it('colours the title of a ghost but lays no border or background under it', () => {
      render(<UserMessage data-testid='message' status='error' title={Title} variant='ghost' />);
      expect(screen.getByText(Title)).toHaveClass('text-error-title');
      expect(screen.getByTestId('message')).not.toHaveClass('border-error-muted');
      expect(screen.getByTestId('message')).not.toHaveClass('from-error-faint');
    });

    it('looks the same in either tone with no status', () => {
      render(
        <>
          <UserMessage
            data-testid='status'
            icon={<UserMessageIcon data-testid='status-badge' icon={Plug} />}
            title={Title}
          />
          <UserMessage
            data-testid='neutral'
            icon={<UserMessageIcon data-testid='neutral-badge' icon={Plug} />}
            title={Title}
            tone='neutral'
          />
        </>,
      );
      const statusMessage = screen.getByTestId('status');
      const neutralMessage = screen.getByTestId('neutral');
      expect(neutralMessage).toHaveAttribute('class', statusMessage.getAttribute('class'));
      expect(within(neutralMessage).getByText(Title)).toHaveAttribute(
        'class',
        within(statusMessage).getByText(Title).getAttribute('class'),
      );
      expect(screen.getByTestId('neutral-badge')).toHaveAttribute(
        'class',
        screen.getByTestId('status-badge').getAttribute('class'),
      );
    });
  });

  it('merges the caller class onto the message and forwards the rest of its props', () => {
    render(
      <UserMessage
        className='max-w-sm'
        data-testid='message'
        density='md'
        id='session-error'
        title={Title}
      />,
    );
    const message = screen.getByTestId('message');
    expect(message).toHaveClass('max-w-sm', 'rounded-xl', 'flex-col');
    expect(message).not.toHaveClass('max-w-md');
    expect(message).toHaveAttribute('id', 'session-error');
  });

  it('renders nothing where it is written once it names a queue', () => {
    render(
      <UserMessageQueueProvider fallbackQueue='app'>
        <div data-testid='host'>
          <UserMessage isClosable queue='app' queueKey='session-error' title={Title}>
            {Description}
          </UserMessage>
        </div>
      </UserMessageQueueProvider>,
    );
    expect(screen.getByTestId('host')).toBeEmptyDOMElement();
  });
});
