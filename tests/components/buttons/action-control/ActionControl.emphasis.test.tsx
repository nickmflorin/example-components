import type { ComponentProps, FC } from 'react';

import { act, isInaccessible, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { ActionControlProps } from '../../../../src/components/buttons/action-control/types';

import { ActionControl } from '../../../../src/components/buttons/action-control/ActionControl';
import { TooltipProvider } from '../../../../src/components/floating/TooltipProvider';
import { ActionControlGroup } from '../../../../src/components/layout/groups/ActionControlGroup';

const SingleIcon = (props: ComponentProps<'svg'>) => <svg {...props} data-testid='single-icon' />;

const ActionRows: readonly [string, ActionControlProps][] = [
  ['an active action', { behavior: 'action', icon: SingleIcon, label: 'Thing', state: 'active' }],
  [
    'an inactive action',
    { behavior: 'action', icon: SingleIcon, label: 'Thing', state: 'inactive' },
  ],
  [
    'an enabled navigation',
    { behavior: 'navigation', icon: SingleIcon, label: 'Thing', state: 'enabled', to: '/x' },
  ],
];

const EmphasizedRows: readonly [string, ActionControlProps][] = [
  [
    'an active action',
    { behavior: 'action', emphasis: 'primary', icon: SingleIcon, label: 'Thing', state: 'active' },
  ],
  [
    'an inactive action',
    {
      behavior: 'action',
      emphasis: 'primary',
      icon: SingleIcon,
      label: 'Thing',
      state: 'inactive',
    },
  ],
  [
    'an enabled navigation',
    {
      behavior: 'navigation',
      emphasis: 'primary',
      icon: SingleIcon,
      label: 'Thing',
      state: 'enabled',
      to: '/x',
    },
  ],
];

const FadedRows: readonly [string, ActionControlProps][] = [
  [
    'a disabled action',
    {
      behavior: 'action',
      emphasis: 'primary',
      icon: SingleIcon,
      label: 'Thing',
      state: 'disabled',
    },
  ],
  [
    'a disabled navigation',
    {
      behavior: 'navigation',
      emphasis: 'primary',
      icon: SingleIcon,
      label: 'Thing',
      state: 'disabled',
      to: '/x',
    },
  ],
];

const PillRows: readonly [string, ActionControlProps][] = [
  [
    'an active action',
    {
      behavior: 'action',
      icon: SingleIcon,
      label: 'Thing',
      pillLabel: 'Pill Text',
      state: 'active',
    },
  ],
  [
    'an inactive action',
    {
      behavior: 'action',
      icon: SingleIcon,
      label: 'Thing',
      pillLabel: 'Pill Text',
      state: 'inactive',
    },
  ],
  [
    'an enabled navigation',
    {
      behavior: 'navigation',
      icon: SingleIcon,
      label: 'Thing',
      pillLabel: 'Pill Text',
      state: 'enabled',
      to: '/x',
    },
  ],
];

const CompactRows: readonly [string, ActionControlProps][] = [
  [
    'an inactive indicator',
    { behavior: 'indicator', icon: SingleIcon, label: 'Thing', state: 'inactive' },
  ],
  [
    'a disabled action',
    {
      behavior: 'action',
      icon: SingleIcon,
      label: 'Thing',
      pillLabel: 'Pill Text',
      state: 'disabled',
    },
  ],
  [
    'a disabled navigation',
    {
      behavior: 'navigation',
      icon: SingleIcon,
      label: 'Thing',
      pillLabel: 'Pill Text',
      state: 'disabled',
      to: '/x',
    },
  ],
];

const Standalone: FC<ActionControlProps> = props => (
  <TooltipProvider>
    <ActionControl {...props} />
  </TooltipProvider>
);

const Grouped: FC<ActionControlProps> = props => (
  <TooltipProvider>
    <ActionControlGroup data-testid='group'>
      <ActionControl {...props} />
    </ActionControlGroup>
  </TooltipProvider>
);

const firePointer = (type: 'pointerout' | 'pointerover', target: Element) => {
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'pointerType', { value: 'mouse' });
  act(() => {
    target.dispatchEvent(event);
  });
};

describe('ActionControl emphasis', () => {
  it.each(EmphasizedRows)('draws %s in primary-dull solid', (_label, props) => {
    render(<Standalone {...props} />);
    expect(screen.getByLabelText('Thing')).toHaveAttribute('data-color', 'primary-dull');
    expect(screen.getByLabelText('Thing')).toHaveAttribute('data-variant', 'solid');
  });

  it.each(ActionRows.filter(([, props]) => props.state === 'inactive'))(
    'draws %s in its muted outlined look without emphasis',
    (_label, props) => {
      render(<Standalone {...props} />);
      expect(screen.getByLabelText('Thing')).toHaveAttribute('data-color', 'muted');
      expect(screen.getByLabelText('Thing')).toHaveAttribute('data-variant', 'outlined');
    },
  );

  it.each(FadedRows)('keeps %s faded to muted ghost', (_label, props) => {
    render(<Standalone {...props} />);
    expect(screen.getByLabelText('Thing')).toHaveAttribute('data-color', 'muted');
    expect(screen.getByLabelText('Thing')).toHaveAttribute('data-variant', 'ghost');
  });

  it.each(EmphasizedRows)('marks %s with its emphasis', (_label, props) => {
    render(<Standalone {...props} />);
    expect(screen.getByLabelText('Thing')).toHaveAttribute('data-action-emphasis', 'primary');
  });

  it.each(FadedRows)('leaves %s unmarked despite its emphasis', (_label, props) => {
    render(<Standalone {...props} />);
    expect(screen.getByLabelText('Thing')).not.toHaveAttribute('data-action-emphasis');
  });

  it.each(ActionRows)('leaves %s unmarked without an emphasis', (_label, props) => {
    render(<Standalone {...props} />);
    expect(screen.getByLabelText('Thing')).not.toHaveAttribute('data-action-emphasis');
  });

  it.each<[string, 'active' | 'inactive', string]>([
    ['an active action', 'active', 'true'],
    ['an inactive action', 'inactive', 'false'],
  ])('leaves aria-pressed and the icon of %s unchanged', (_label, state, pressed) => {
    render(
      <Standalone
        aria-pressed={false}
        behavior='action'
        emphasis='primary'
        icon={SingleIcon}
        label='Thing'
        state={state}
      />,
    );
    expect(screen.getByLabelText('Thing')).toHaveAttribute('aria-pressed', pressed);
    expect(screen.getByTestId('single-icon')).toBeInTheDocument();
  });
});

describe('ActionControl in an action control group', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({ matches: query === '(hover: hover)' })),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it.each([...PillRows, ...CompactRows])(
    'draws no label inside %s outside a group',
    (_label, props) => {
      render(<Standalone {...props} />);
      expect(within(screen.getByLabelText('Thing')).queryByText('Pill Text')).toBeNull();
      expect(screen.getByLabelText('Thing')).toHaveAttribute('data-tooltip-label', 'Thing');
    },
  );

  it.each(PillRows)('draws the pill label of %s hidden, after the icon', (_label, props) => {
    render(<Grouped {...props} />);
    const label = within(screen.getByLabelText('Thing')).getByText('Pill Text');
    expect(isInaccessible(label)).toBe(true);
    expect(
      screen.getByTestId('single-icon').compareDocumentPosition(label) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeGreaterThan(0);
  });

  it('draws the pill label of an enabled navigation inside its anchor', () => {
    render(
      <Grouped
        behavior='navigation'
        icon={SingleIcon}
        label='Thing'
        pillLabel='Pill Text'
        state='enabled'
        to='/x'
      />,
    );
    expect(screen.getByRole('link', { name: 'Thing' })).toContainElement(
      screen.getByText('Pill Text'),
    );
    firePointer('pointerover', screen.getByTestId('group'));
    expect(screen.getByRole('link', { name: 'Pill Text' })).toContainElement(
      screen.getByText('Pill Text'),
    );
  });

  it.each(PillRows)('names %s by its pill label once the group expands', (_label, props) => {
    render(<Grouped {...props} />);
    expect(screen.getByLabelText('Thing')).toHaveAttribute('data-tooltip-label', 'Thing');
    expect(screen.queryByLabelText('Pill Text')).toBeNull();
    firePointer('pointerover', screen.getByTestId('group'));
    expect(screen.getByLabelText('Pill Text')).toHaveAttribute('data-action-pill', '');
    expect(screen.queryByLabelText('Thing')).toBeNull();
  });

  it.each(PillRows)('widens %s from a square to a minimum width', (_label, props) => {
    render(<Grouped {...props} />);
    expect(screen.getByLabelText('Thing')).not.toHaveClass('aspect-square');
    expect(screen.getByLabelText('Thing')).toHaveClass(
      'min-w-(--icon-button-height)',
      'ps-(--icon-button-inset)',
    );
  });

  it.each(CompactRows)('keeps %s a square with no label inside a group', (_label, props) => {
    render(<Grouped {...props} />);
    expect(screen.getByLabelText('Thing')).toHaveClass('aspect-square');
    expect(screen.getByLabelText('Thing')).not.toHaveClass('min-w-(--icon-button-height)');
    expect(screen.getByLabelText('Thing')).not.toHaveAttribute('data-action-pill');
    expect(within(screen.getByLabelText('Thing')).queryByText('Pill Text')).toBeNull();
    expect(screen.getByLabelText('Thing')).toHaveAttribute('data-tooltip-label', 'Thing');
  });

  it.each(CompactRows)('keeps the tooltip of %s while the group is expanded', (_label, props) => {
    render(<Grouped {...props} />);
    firePointer('pointerover', screen.getByTestId('group'));
    expect(screen.getByTestId('group')).toHaveAttribute('data-expanded', '');
    expect(screen.getByLabelText('Thing')).toHaveAttribute('data-tooltip-label', 'Thing');
  });

  it('keeps the square outside a group', () => {
    render(<Standalone behavior='action' icon={SingleIcon} label='Thing' state='inactive' />);
    expect(screen.getByLabelText('Thing')).toHaveClass('aspect-square');
  });

  it('carries tooltip attributes while the group is collapsed', () => {
    render(<Grouped behavior='action' icon={SingleIcon} label='Thing' state='inactive' />);
    expect(screen.getByLabelText('Thing')).toHaveAttribute('data-tooltip-label', 'Thing');
  });

  it('drops the tooltip attributes of a pill while the group is expanded and restores them', () => {
    render(
      <Grouped
        behavior='action'
        icon={SingleIcon}
        label='Thing'
        pillLabel='Pill Text'
        state='inactive'
      />,
    );
    firePointer('pointerover', screen.getByTestId('group'));
    expect(screen.getByTestId('group')).toHaveAttribute('data-expanded', '');
    expect(screen.getByLabelText('Pill Text')).not.toHaveAttribute('data-tooltip-label');
    firePointer('pointerout', screen.getByTestId('group'));
    expect(screen.getByLabelText('Thing')).toHaveAttribute('data-tooltip-label', 'Thing');
  });

  it('keeps the tooltip of a control with no pill label while the group is expanded', () => {
    render(<Grouped behavior='action' icon={SingleIcon} label='Thing' state='inactive' />);
    firePointer('pointerover', screen.getByTestId('group'));
    expect(screen.getByLabelText('Thing')).toHaveAttribute('data-tooltip-label', 'Thing');
  });
});
