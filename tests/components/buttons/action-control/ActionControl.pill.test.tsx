import type { ComponentProps, FC } from 'react';

import { act, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { ActionControlProps } from '../../../../src/components/buttons/action-control/types';

import { ActionControl } from '../../../../src/components/buttons/action-control/ActionControl';
import { TooltipProvider } from '../../../../src/components/floating/TooltipProvider';
import { ActionControlGroup } from '../../../../src/components/layout/groups/ActionControlGroup';

const SingleIcon = (props: ComponentProps<'svg'>) => <svg {...props} data-testid='single-icon' />;

const InactiveAction: ActionControlProps = {
  behavior: 'action',
  icon: SingleIcon,
  label: 'Thing',
  pillLabel: 'Pill Text',
  state: 'inactive',
};

const DisabledAction: ActionControlProps = {
  behavior: 'action',
  icon: SingleIcon,
  label: 'Thing',
  pillLabel: 'Pill Text',
  state: 'disabled',
};

const EnabledNavigation: ActionControlProps = {
  behavior: 'navigation',
  icon: SingleIcon,
  label: 'Thing',
  pillLabel: 'Pill Text',
  state: 'enabled',
  to: '/x',
};

const LateAction: ActionControlProps = {
  behavior: 'action',
  icon: SingleIcon,
  label: 'Late',
  pillLabel: 'Late Pill',
  state: 'inactive',
};

const Grouped: FC<{ readonly controls: readonly ActionControlProps[] }> = ({ controls }) => (
  <TooltipProvider>
    <ActionControlGroup data-testid='group'>
      {controls.map(props => (
        <ActionControl key={props.label} {...props} />
      ))}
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

const openGroup = () => {
  firePointer('pointerover', screen.getByTestId('group'));
};

const closeGroup = () => {
  firePointer('pointerout', screen.getByTestId('group'));
};

describe('ActionControl pill', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({ matches: query === '(hover: hover)' })),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe('markup', () => {
    it.each<[string, ActionControlProps]>([
      ['an inactive action', InactiveAction],
      ['an enabled navigation', EnabledNavigation],
    ])('marks %s inside a group as a pill', (_label, props) => {
      render(<Grouped controls={[props]} />);
      expect(screen.getByLabelText('Thing')).toHaveAttribute('data-action-pill', '');
    });

    it('leaves a control with no pill label unmarked', () => {
      render(
        <Grouped
          controls={[{ behavior: 'action', icon: SingleIcon, label: 'Thing', state: 'inactive' }]}
        />,
      );
      expect(screen.getByLabelText('Thing')).not.toHaveAttribute('data-action-pill');
    });

    it.each(['', '   '])('gives a control whose pill label is %j no pill', pillLabel => {
      render(<Grouped controls={[{ ...InactiveAction, pillLabel }]} />);
      expect(screen.getByLabelText('Thing')).not.toHaveAttribute('data-action-pill');
      expect(screen.getByLabelText('Thing')).toHaveClass('aspect-square');
      expect(within(screen.getByLabelText('Thing')).queryByText('Pill Text')).toBeNull();
    });

    it.each<[string, ActionControlProps]>([
      ['an inactive action', InactiveAction],
      ['an enabled navigation', EnabledNavigation],
    ])('names %s by its pill label only while the group is open', (_label, props) => {
      render(<Grouped controls={[props]} />);
      expect(screen.getByLabelText('Thing')).toHaveAttribute('data-tooltip-label', 'Thing');
      expect(screen.queryByLabelText('Pill Text')).toBeNull();
      openGroup();
      expect(screen.getByLabelText('Pill Text')).toHaveAttribute('data-action-pill', '');
      expect(screen.queryByLabelText('Thing')).toBeNull();
    });

    it.each([
      ['an inactive action', InactiveAction],
      ['an enabled navigation', EnabledNavigation],
    ])('returns %s to its full label once the group closes', (_label, props) => {
      render(<Grouped controls={[props]} />);
      openGroup();
      closeGroup();
      expect(screen.getByLabelText('Thing')).toHaveAttribute('data-action-pill', '');
      expect(screen.queryByLabelText('Pill Text')).toBeNull();
    });
  });

  describe('label', () => {
    it('draws the visible label in small foreground text at the medium weight', () => {
      render(<Grouped controls={[InactiveAction]} />);
      expect(within(screen.getByLabelText('Thing')).getByText('Pill Text')).toHaveClass(
        'text-xs-plus',
        'leading-5',
        'text-foreground',
        'font-medium',
      );
    });

    it('keeps the text at full width and fades it in only after the width has opened', () => {
      render(<Grouped controls={[InactiveAction]} />);
      expect(within(screen.getByLabelText('Thing')).getByText('Pill Text')).toHaveClass(
        'w-max',
        'opacity-0',
        'group-data-[expanded]/action-group:opacity-100',
        'motion-safe:group-data-[expanded]/action-group:delay-(--duration-base)',
      );
    });

    it('leaves the wrapper of the label without automatic side margins', () => {
      render(<Grouped controls={[InactiveAction]} />);
      const wrapper = within(screen.getByLabelText('Thing'))
        .getAllByRole('generic', { hidden: true })
        .find(element => element.classList.contains('grid-cols-[0fr]'));
      expect(wrapper).toContainElement(
        within(screen.getByLabelText('Thing')).getByText('Pill Text'),
      );
      expect(wrapper).not.toHaveClass('mx-auto');
    });
  });

  describe('tooltip', () => {
    it('suppresses the tooltip of a pill only while the group is expanded', () => {
      render(<Grouped controls={[InactiveAction]} />);
      openGroup();
      expect(screen.getByLabelText('Pill Text')).not.toHaveAttribute('data-tooltip-label');
      closeGroup();
      expect(screen.getByLabelText('Thing')).toHaveAttribute('data-tooltip-label', 'Thing');
    });

    it('keeps the tooltip of a disabled control while the group is expanded', () => {
      render(<Grouped controls={[DisabledAction]} />);
      openGroup();
      expect(screen.getByLabelText('Thing')).toHaveAttribute('data-tooltip-label', 'Thing');
    });

    it('keeps the tooltip of an indicator while the group is expanded', () => {
      render(
        <Grouped
          controls={[{ behavior: 'indicator', icon: SingleIcon, label: 'Thing', state: 'active' }]}
        />,
      );
      openGroup();
      expect(screen.getByLabelText('Thing')).toHaveAttribute('data-tooltip-label', 'Thing');
    });
  });

  describe('outside a group', () => {
    it.each<[string, ActionControlProps]>([
      ['an inactive action', InactiveAction],
      ['an enabled navigation', EnabledNavigation],
    ])('renders %s with a pill label exactly as before', (_label, props) => {
      render(
        <TooltipProvider>
          <ActionControl {...props} />
        </TooltipProvider>,
      );
      expect(screen.getByLabelText('Thing')).not.toHaveAttribute('data-action-pill');
      expect(screen.getByLabelText('Thing')).toHaveClass('aspect-square');
      expect(within(screen.getByLabelText('Thing')).queryByText('Pill Text')).toBeNull();
      expect(screen.getByLabelText('Thing')).toHaveAttribute('data-tooltip-label', 'Thing');
    });
  });

  describe('latch while the group is open', () => {
    it('keeps a control that becomes disabled a pill until the group closes', () => {
      const { rerender } = render(<Grouped controls={[InactiveAction]} />);
      openGroup();
      rerender(<Grouped controls={[DisabledAction]} />);
      expect(screen.getByLabelText('Pill Text')).toHaveAttribute('data-action-state', 'disabled');
      expect(screen.getByLabelText('Pill Text')).toHaveAttribute('data-action-pill', '');
      expect(within(screen.getByLabelText('Pill Text')).getByText('Pill Text')).toBeInTheDocument();
      closeGroup();
      expect(screen.getByLabelText('Thing')).not.toHaveAttribute('data-action-pill');
      expect(within(screen.getByLabelText('Thing')).queryByText('Pill Text')).toBeNull();
    });

    it('keeps a control that becomes enabled compact until the group closes', () => {
      const { rerender } = render(<Grouped controls={[DisabledAction]} />);
      openGroup();
      rerender(<Grouped controls={[InactiveAction]} />);
      expect(screen.getByLabelText('Thing')).toHaveAttribute('data-action-state', 'inactive');
      expect(screen.getByLabelText('Thing')).not.toHaveAttribute('data-action-pill');
      expect(screen.getByLabelText('Thing')).toHaveClass('aspect-square');
      expect(within(screen.getByLabelText('Thing')).queryByText('Pill Text')).toBeNull();
    });

    it('turns a control enabled while open into a pill once the group closes', () => {
      const { rerender } = render(<Grouped controls={[DisabledAction]} />);
      openGroup();
      rerender(<Grouped controls={[InactiveAction]} />);
      closeGroup();
      expect(screen.getByLabelText('Thing')).toHaveAttribute('data-action-pill', '');
      expect(within(screen.getByLabelText('Thing')).getByText('Pill Text')).toBeInTheDocument();
      expect(screen.getByLabelText('Thing')).toHaveAttribute('data-tooltip-label', 'Thing');
    });

    it('draws a control that mounts while open compact, then a pill once it closes', () => {
      const { rerender } = render(<Grouped controls={[InactiveAction]} />);
      openGroup();
      rerender(<Grouped controls={[InactiveAction, LateAction]} />);
      expect(screen.getByLabelText('Late')).not.toHaveAttribute('data-action-pill');
      expect(within(screen.getByLabelText('Late')).queryByText('Late Pill')).toBeNull();
      closeGroup();
      expect(screen.getByLabelText('Late')).toHaveAttribute('data-action-pill', '');
      expect(within(screen.getByLabelText('Late')).getByText('Late Pill')).toBeInTheDocument();
    });
  });
});
