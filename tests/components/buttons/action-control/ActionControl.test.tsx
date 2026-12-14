import type { ComponentProps, FC, ReactElement, SyntheticEvent } from 'react';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type { ActionControlProps } from '../../../../src/components/buttons/action-control/types';

import { ActionControl } from '../../../../src/components/buttons/action-control/ActionControl';
import { TooltipProvider } from '../../../../src/components/floating/TooltipProvider';

const ActiveIcon = (props: ComponentProps<'svg'>) => <svg {...props} data-testid='active-icon' />;

const InactiveIcon = (props: ComponentProps<'svg'>) => (
  <svg {...props} data-testid='inactive-icon' />
);

const SingleIcon = (props: ComponentProps<'svg'>) => <svg {...props} data-testid='single-icon' />;

const HoverIcon = (props: ComponentProps<'svg'>) => <svg {...props} data-testid='hover-icon' />;

const IconPair = { active: ActiveIcon, inactive: InactiveIcon };

const HoverIconPair = { active: ActiveIcon, activeHover: HoverIcon, inactive: InactiveIcon };

const StateAppearances = {
  active: { color: 'primary-dull', variant: 'solid' },
  disabled: { color: 'muted', variant: 'ghost' },
  enabled: { color: 'muted', variant: 'outlined' },
  inactive: { color: 'muted', variant: 'outlined' },
} as const satisfies Record<
  ActionControlProps['state'],
  { readonly color: string; readonly variant: string }
>;

const preventSubmit = (event: SyntheticEvent) => {
  event.preventDefault();
};

const TooltipHarness: FC<ActionControlProps> = props => (
  <TooltipProvider>
    <ActionControl {...props} />
  </TooltipProvider>
);

const AllCases: readonly [string, ActionControlProps][] = [
  ['an active action', { behavior: 'action', icon: SingleIcon, label: 'Thing', state: 'active' }],
  [
    'an inactive action',
    { behavior: 'action', icon: SingleIcon, label: 'Thing', state: 'inactive' },
  ],
  [
    'a disabled action',
    { behavior: 'action', icon: SingleIcon, label: 'Thing', state: 'disabled' },
  ],
  [
    'an active indicator',
    { behavior: 'indicator', icon: SingleIcon, label: 'Thing', state: 'active' },
  ],
  [
    'an inactive indicator',
    { behavior: 'indicator', icon: SingleIcon, label: 'Thing', state: 'inactive' },
  ],
  [
    'an enabled navigation',
    { behavior: 'navigation', icon: SingleIcon, label: 'Thing', state: 'enabled', to: '/x' },
  ],
  [
    'a disabled navigation',
    { behavior: 'navigation', icon: SingleIcon, label: 'Thing', state: 'disabled', to: '/x' },
  ],
];

const AriaPressedByState = {
  active: 'true',
  inactive: 'false',
} as const satisfies Record<'active' | 'inactive', 'false' | 'true'>;

describe('ActionControl', () => {
  describe.each(['active', 'inactive'] as const)('an action in the %s state', state => {
    it('renders a button named by its label', () => {
      render(
        <TooltipHarness behavior='action' icon={SingleIcon} label='Save item' state={state} />,
      );
      expect(screen.getByRole('button', { name: 'Save item' })).toBeInTheDocument();
    });

    it('fires onClick when clicked', async () => {
      expect.hasAssertions();
      const onClick = vi.fn();
      render(
        <TooltipHarness
          behavior='action'
          icon={SingleIcon}
          label='Save'
          onClick={onClick}
          state={state}
        />,
      );
      await userEvent.click(screen.getByRole('button', { name: 'Save' }));
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('defaults its type to button', () => {
      render(<TooltipHarness behavior='action' icon={SingleIcon} label='Save' state={state} />);
      expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('type', 'button');
    });

    it('passes its type, name and value to the button', () => {
      render(
        <TooltipHarness
          behavior='action'
          icon={SingleIcon}
          label='Save'
          name='intent'
          state={state}
          type='submit'
          value='save'
        />,
      );
      expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('type', 'submit');
      expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('name', 'intent');
      expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('value', 'save');
    });

    it('is not aria-disabled', () => {
      render(<TooltipHarness behavior='action' icon={SingleIcon} label='Save' state={state} />);
      expect(screen.getByRole('button', { name: 'Save' })).not.toHaveAttribute('aria-disabled');
    });

    it('derives aria-pressed from its state and forwards aria-describedby', () => {
      render(
        <TooltipHarness
          aria-describedby='save-status'
          aria-pressed={false}
          behavior='action'
          icon={SingleIcon}
          label='Save'
          state={state}
        />,
      );
      const button = screen.getByRole('button', { name: 'Save' });
      expect(button).toHaveAttribute('aria-pressed', AriaPressedByState[state]);
      expect(button).toHaveAttribute('aria-describedby', 'save-status');
    });

    it('sets no aria-pressed when it is not given one', () => {
      render(<TooltipHarness behavior='action' icon={SingleIcon} label='Save' state={state} />);
      expect(screen.getByRole('button', { name: 'Save' })).not.toHaveAttribute('aria-pressed');
    });

    it('forwards aria-expanded and aria-controls to the button', () => {
      render(
        <TooltipHarness
          aria-controls='save-menu'
          aria-expanded
          behavior='action'
          icon={SingleIcon}
          label='Save'
          state={state}
        />,
      );
      const button = screen.getByRole('button', { name: 'Save' });
      expect(button).toHaveAttribute('aria-expanded', 'true');
      expect(button).toHaveAttribute('aria-controls', 'save-menu');
    });

    it('swaps its icon for a spinner and reports itself busy while loading', () => {
      render(
        <TooltipHarness behavior='action' icon={SingleIcon} isLoading label='Save' state={state} />,
      );
      const button = screen.getByRole('button', { name: 'Save' });
      expect(button).toHaveAttribute('aria-busy', 'true');
      expect(screen.queryByTestId('single-icon')).not.toBeInTheDocument();
      expect(button.innerHTML).toContain('animate-spin');
    });
  });

  it('keeps focus on its element when an action moves between inactive and disabled', async () => {
    expect.hasAssertions();
    const { rerender } = render(
      <TooltipHarness behavior='action' icon={SingleIcon} label='Save' state='inactive' />,
    );
    const button = screen.getByRole('button', { name: 'Save' });
    await userEvent.tab();
    rerender(<TooltipHarness behavior='action' icon={SingleIcon} label='Save' state='disabled' />);
    expect(screen.getByRole('button', { name: 'Save' })).toBe(button);
    expect(button).toHaveFocus();
    expect(button).toHaveAttribute('aria-disabled', 'true');
  });

  describe('an action in the disabled state', () => {
    it('is aria-disabled and not natively disabled', () => {
      render(<TooltipHarness behavior='action' icon={SingleIcon} label='Save' state='disabled' />);
      expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-disabled', 'true');
      expect(screen.getByRole('button', { name: 'Save' })).not.toBeDisabled();
    });

    it.each([true, false])('keeps aria-pressed at %s and keeps aria-describedby', pressed => {
      render(
        <TooltipHarness
          aria-describedby='save-status'
          aria-pressed={pressed}
          behavior='action'
          icon={SingleIcon}
          label='Save'
          state='disabled'
        />,
      );
      const button = screen.getByRole('button', { name: 'Save' });
      expect(button).toHaveAttribute('aria-pressed', String(pressed));
      expect(button).toHaveAttribute('aria-describedby', 'save-status');
    });

    it('sets no aria-pressed when it is not given one', () => {
      render(<TooltipHarness behavior='action' icon={SingleIcon} label='Save' state='disabled' />);
      expect(screen.getByRole('button', { name: 'Save' })).not.toHaveAttribute('aria-pressed');
    });

    it('keeps aria-expanded and aria-controls', () => {
      render(
        <TooltipHarness
          aria-controls='save-menu'
          aria-expanded
          behavior='action'
          icon={SingleIcon}
          label='Save'
          state='disabled'
        />,
      );
      const button = screen.getByRole('button', { name: 'Save' });
      expect(button).toHaveAttribute('aria-expanded', 'true');
      expect(button).toHaveAttribute('aria-controls', 'save-menu');
    });

    it('keeps the toggle state its pressed control had when it becomes disabled', () => {
      const { rerender } = render(
        <TooltipHarness
          aria-pressed
          behavior='action'
          icon={SingleIcon}
          label='Save'
          state='active'
        />,
      );
      expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-pressed', 'true');
      rerender(
        <TooltipHarness
          aria-pressed
          behavior='action'
          icon={SingleIcon}
          label='Save'
          state='disabled'
        />,
      );
      expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-pressed', 'true');
    });

    it('does not fire onClick when clicked', async () => {
      expect.hasAssertions();
      const onClick = vi.fn();
      render(
        <TooltipHarness
          behavior='action'
          icon={SingleIcon}
          label='Save'
          onClick={onClick}
          state='disabled'
        />,
      );
      await userEvent.click(screen.getByRole('button', { name: 'Save' }));
      expect(onClick).not.toHaveBeenCalled();
    });

    it('does not submit a form even when given type submit', async () => {
      expect.hasAssertions();
      const onSubmit = vi.fn(preventSubmit);
      render(
        <TooltipProvider>
          <form onSubmit={onSubmit}>
            <ActionControl
              behavior='action'
              icon={SingleIcon}
              label='Save'
              state='disabled'
              type='submit'
            />
          </form>
        </TooltipProvider>,
      );
      await userEvent.click(screen.getByRole('button', { name: 'Save' }));
      expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('type', 'button');
      expect(onSubmit).not.toHaveBeenCalled();
    });
  });

  describe('a navigation in the enabled state', () => {
    it('renders a link to its destination named by its label', () => {
      render(
        <TooltipHarness
          behavior='navigation'
          icon={SingleIcon}
          label='Open item'
          state='enabled'
          to='/items/1'
        />,
      );
      expect(screen.getByRole('link', { name: 'Open item' })).toHaveAttribute(
        'href',
        '/items/1',
      );
    });

    it('fires onFocus and onPointerEnter on the link', async () => {
      expect.hasAssertions();
      const onFocus = vi.fn();
      const onPointerEnter = vi.fn();
      render(
        <TooltipHarness
          behavior='navigation'
          icon={SingleIcon}
          label='Open item'
          onFocus={onFocus}
          onPointerEnter={onPointerEnter}
          state='enabled'
          to='/items/1'
        />,
      );
      await userEvent.tab();
      await userEvent.hover(screen.getByRole('link', { name: 'Open item' }));
      expect(onFocus).toHaveBeenCalledTimes(1);
      expect(onPointerEnter).toHaveBeenCalledTimes(1);
    });
  });

  it('swaps a navigation from an anchor to a button when it becomes disabled', () => {
    const { rerender } = render(
      <TooltipHarness
        behavior='navigation'
        icon={SingleIcon}
        label='Open item'
        state='enabled'
        to='/items/1'
      />,
    );
    const link = screen.getByRole('link', { name: 'Open item' });
    rerender(
      <TooltipHarness
        behavior='navigation'
        icon={SingleIcon}
        label='Open item'
        state='disabled'
        to='/items/1'
      />,
    );
    expect(link).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open item' }).tagName).toBe('BUTTON');
  });

  describe('a navigation in the disabled state', () => {
    it('renders no link', () => {
      render(
        <TooltipHarness
          behavior='navigation'
          icon={SingleIcon}
          label='Open item'
          state='disabled'
          to='/items/1'
        />,
      );
      expect(screen.queryByRole('link')).not.toBeInTheDocument();
    });

    it('renders an aria-disabled control instead', () => {
      render(
        <TooltipHarness
          behavior='navigation'
          icon={SingleIcon}
          label='Open item'
          state='disabled'
          to='/items/1'
        />,
      );
      expect(screen.getByRole('button', { name: 'Open item' })).toHaveAttribute(
        'aria-disabled',
        'true',
      );
    });
  });

  describe.each(['active', 'inactive'] as const)('an indicator in the %s state', state => {
    it('renders an aria-disabled control named by its label', () => {
      render(
        <TooltipHarness behavior='indicator' icon={SingleIcon} label='Verified' state={state} />,
      );
      expect(screen.getByRole('button', { name: 'Verified' })).toHaveAttribute(
        'aria-disabled',
        'true',
      );
    });

    it('does nothing when clicked', async () => {
      expect.hasAssertions();
      const onSubmit = vi.fn(preventSubmit);
      render(
        <TooltipProvider>
          <form onSubmit={onSubmit}>
            <ActionControl behavior='indicator' icon={SingleIcon} label='Verified' state={state} />
          </form>
        </TooltipProvider>,
      );
      await userEvent.click(screen.getByRole('button', { name: 'Verified' }));
      expect(screen.getByRole('button', { name: 'Verified' })).toHaveAttribute('type', 'button');
      expect(onSubmit).not.toHaveBeenCalled();
    });

    it('shows a tooltip carrying its label when focused', async () => {
      expect.hasAssertions();
      render(
        <TooltipHarness behavior='indicator' icon={SingleIcon} label='Verified' state={state} />,
      );
      await userEvent.tab();
      expect(await screen.findByRole('tooltip')).toHaveTextContent('Verified');
    });
  });

  it('opens no tooltip when it has none, and keeps its label as its name', async () => {
    expect.hasAssertions();
    render(
      <TooltipHarness
        behavior='action'
        hasTooltip={false}
        icon={SingleIcon}
        label='Unavailable'
        state='disabled'
      />,
    );
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Unavailable' })).toHaveFocus();
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  describe('its icon', () => {
    it.each(AllCases)('draws a single icon for %s', (_label, props) => {
      render(<TooltipHarness {...props} />);
      expect(screen.getByTestId('single-icon')).toBeInTheDocument();
    });

    it.each<[string, 'active' | 'disabled' | 'inactive', string]>([
      ['the active icon in the active state', 'active', 'active-icon'],
      ['the inactive icon in the inactive state', 'inactive', 'inactive-icon'],
      ['the inactive icon in the disabled state', 'disabled', 'inactive-icon'],
    ])('draws %s of a pair', (_label, state, expected) => {
      render(<TooltipHarness behavior='action' icon={IconPair} label='Pin' state={state} />);
      expect(screen.getAllByTestId(/-icon$/u)).toStrictEqual([screen.getByTestId(expected)]);
    });

    it('draws the active icon of a pair for an active indicator', () => {
      render(<TooltipHarness behavior='indicator' icon={IconPair} label='Pinned' state='active' />);
      expect(screen.getByTestId('active-icon')).toBeInTheDocument();
    });

    it('draws the inactive icon of a pair for an inactive indicator', () => {
      render(
        <TooltipHarness behavior='indicator' icon={IconPair} label='Pinned' state='inactive' />,
      );
      expect(screen.getByTestId('inactive-icon')).toBeInTheDocument();
    });

    it('draws the rest and hover glyphs of an active action whose pair has a hover icon', () => {
      render(<TooltipHarness behavior='action' icon={HoverIconPair} label='Team' state='active' />);
      expect(screen.getByTestId('active-icon')).toHaveAttribute('data-action-icon', 'rest');
      expect(screen.getByTestId('hover-icon')).toHaveAttribute('data-action-icon', 'hover');
    });

    it('draws only the inactive glyph for an inactive action whose pair has a hover icon', () => {
      render(
        <TooltipHarness behavior='action' icon={HoverIconPair} label='Team' state='inactive' />,
      );
      expect(screen.getAllByTestId(/-icon$/u)).toStrictEqual([screen.getByTestId('inactive-icon')]);
      expect(screen.getByTestId('inactive-icon')).not.toHaveAttribute('data-action-icon');
    });

    it.each<[string, ActionControlProps]>([
      ['an action', { behavior: 'action', icon: HoverIconPair, label: 'Team', state: 'active' }],
      ['an indicator', { behavior: 'indicator', icon: IconPair, label: 'Pin', state: 'active' }],
      [
        'a disabled action',
        { behavior: 'action', icon: SingleIcon, label: 'Go', state: 'disabled' },
      ],
    ])('hides the glyphs of %s from assistive technology', (_label, props) => {
      render(<TooltipHarness {...props} />);
      for (const glyph of screen.getAllByTestId(/-icon$/u)) {
        expect(glyph).toHaveAttribute('aria-hidden', 'true');
      }
    });

    it('draws only the spinner for a loading action whose pair has a hover icon', () => {
      render(
        <TooltipHarness
          behavior='action'
          icon={HoverIconPair}
          isLoading
          label='Team'
          state='active'
        />,
      );
      expect(screen.queryByTestId('active-icon')).not.toBeInTheDocument();
      expect(screen.queryByTestId('hover-icon')).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Team' }).innerHTML).toContain('animate-spin');
    });

    it('draws one untagged glyph for an active action whose pair has no hover icon', () => {
      render(<TooltipHarness behavior='action' icon={IconPair} label='Pin' state='active' />);
      expect(screen.getAllByTestId(/-icon$/u)).toStrictEqual([screen.getByTestId('active-icon')]);
      expect(screen.getByTestId('active-icon')).not.toHaveAttribute('data-action-icon');
    });
  });

  describe('its size', () => {
    it('defaults to the md control step', () => {
      render(<TooltipHarness behavior='action' icon={SingleIcon} label='Save' state='active' />);
      expect(screen.getByRole('button', { name: 'Save' })).toHaveClass('h-control-md');
      expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('data-size', 'md');
    });

    it('takes a control step', () => {
      render(
        <TooltipHarness
          behavior='action'
          icon={SingleIcon}
          label='Save'
          size='sm'
          state='active'
        />,
      );
      expect(screen.getByRole('button', { name: 'Save' })).toHaveClass('h-control-sm');
      expect(screen.getByRole('button', { name: 'Save' })).not.toHaveClass('h-control-md');
    });

    it('takes a number of pixels', () => {
      render(
        <TooltipHarness
          behavior='action'
          icon={SingleIcon}
          label='Save'
          size={26}
          state='active'
        />,
      );
      const button = screen.getByRole('button', { name: 'Save' });
      expect(button).toHaveClass('size-(--icon-button-size)');
      expect(button.style.getPropertyValue('--icon-button-size')).toBe('26px');
    });

    it.each<[string, ActionControlProps['size']]>([
      ['the default step', undefined],
      ['the sm step', 'sm'],
      ['26 pixels', 26],
    ])('draws its icon at the md icon size at %s', (_label, size) => {
      render(
        <TooltipHarness
          behavior='action'
          icon={SingleIcon}
          label='Save'
          size={size}
          state='active'
        />,
      );
      expect(screen.getByTestId('single-icon')).toHaveClass('size-icon-md');
    });
  });

  describe('its attributes', () => {
    it.each(AllCases)(
      'renders as an icon button marked as an action control for %s',
      (_label, props) => {
        render(<TooltipHarness {...props} />);
        expect(screen.getByLabelText('Thing')).toHaveAttribute('data-slot', 'icon-button');
        expect(screen.getByLabelText('Thing')).toHaveAttribute('data-action-control', '');
        expect(screen.getByLabelText('Thing')).toHaveAttribute('data-action-state', props.state);
      },
    );

    it.each(AllCases)('carries the color and variant of its state for %s', (_label, props) => {
      render(<TooltipHarness {...props} />);
      expect(screen.getByLabelText('Thing')).toHaveAttribute(
        'data-color',
        StateAppearances[props.state].color,
      );
      expect(screen.getByLabelText('Thing')).toHaveAttribute(
        'data-variant',
        StateAppearances[props.state].variant,
      );
    });

    it('gives a disabled action the not-allowed cursor and the dimmed look', () => {
      render(<TooltipHarness behavior='action' icon={SingleIcon} label='Save' state='disabled' />);
      expect(screen.getByRole('button', { name: 'Save' })).toHaveClass(
        'cursor-not-allowed',
        'aria-disabled:opacity-35',
      );
    });

    it.each(['active', 'inactive'] as const)(
      'gives an indicator in the %s state the default cursor',
      state => {
        render(
          <TooltipHarness behavior='indicator' icon={SingleIcon} label='Verified' state={state} />,
        );
        expect(screen.getByRole('button', { name: 'Verified' })).toHaveClass('cursor-default');
      },
    );
  });

  describe('its ref', () => {
    type RefCapture = (node: HTMLElement | null) => void;

    const refCases: readonly [string, (ref: RefCapture) => ReactElement, string][] = [
      [
        'an active action',
        ref => (
          <ActionControl
            behavior='action'
            icon={SingleIcon}
            label='Thing'
            ref={ref}
            state='active'
          />
        ),
        'BUTTON',
      ],
      [
        'an inactive action',
        ref => (
          <ActionControl
            behavior='action'
            icon={SingleIcon}
            label='Thing'
            ref={ref}
            state='inactive'
          />
        ),
        'BUTTON',
      ],
      [
        'a disabled action',
        ref => (
          <ActionControl
            behavior='action'
            icon={SingleIcon}
            label='Thing'
            ref={ref}
            state='disabled'
          />
        ),
        'BUTTON',
      ],
      [
        'an active indicator',
        ref => (
          <ActionControl
            behavior='indicator'
            icon={SingleIcon}
            label='Thing'
            ref={ref}
            state='active'
          />
        ),
        'BUTTON',
      ],
      [
        'an inactive indicator',
        ref => (
          <ActionControl
            behavior='indicator'
            icon={SingleIcon}
            label='Thing'
            ref={ref}
            state='inactive'
          />
        ),
        'BUTTON',
      ],
      [
        'an enabled navigation',
        ref => (
          <ActionControl
            behavior='navigation'
            icon={SingleIcon}
            label='Thing'
            ref={ref}
            state='enabled'
            to='/x'
          />
        ),
        'A',
      ],
      [
        'a disabled navigation',
        ref => (
          <ActionControl
            behavior='navigation'
            icon={SingleIcon}
            label='Thing'
            ref={ref}
            state='disabled'
            to='/x'
          />
        ),
        'BUTTON',
      ],
    ];

    it.each(refCases)('lands on the element %s renders', (_label, build, tagName) => {
      expect.hasAssertions();
      const ref = vi.fn<RefCapture>();
      render(<TooltipProvider>{build(ref)}</TooltipProvider>);
      expect(ref).toHaveBeenCalledWith(screen.getByLabelText('Thing'));
      expect(screen.getByLabelText('Thing').tagName).toBe(tagName);
    });
  });

  it('merges its className onto the control', () => {
    render(
      <TooltipHarness
        behavior='action'
        className='custom-class'
        icon={SingleIcon}
        label='Save'
        state='active'
      />,
    );
    expect(screen.getByRole('button', { name: 'Save' })).toHaveClass(
      'custom-class',
      'h-control-md',
    );
  });
});
