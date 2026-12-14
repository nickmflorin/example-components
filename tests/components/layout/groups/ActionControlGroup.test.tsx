import type { FC } from 'react';

import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { ActionControlGroupProps } from '../../../../src/components/layout/groups/ActionControlGroup';

import { useActionControlGroup } from '../../../../src/components/buttons/context/action-control-group-context';
import { ActionControlGroup } from '../../../../src/components/layout/groups/ActionControlGroup';

const stubHoverCapability = (isHoverCapable: boolean) => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({ matches: isHoverCapable && query === '(hover: hover)' })),
  );
};

const stubFocusVisible = (isFocusVisible: boolean) => {
  const original = Element.prototype.matches;
  vi.spyOn(Element.prototype, 'matches').mockImplementation(function matches(
    this: Element,
    selector: string,
  ) {
    return selector === ':focus-visible' ? isFocusVisible : original.call(this, selector);
  });
};

const firePointer = (type: 'pointerout' | 'pointerover', pointerType: string, target: Element) => {
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'pointerType', { value: pointerType });
  act(() => {
    target.dispatchEvent(event);
  });
};

const ExpansionProbe: FC = () => {
  const group = useActionControlGroup();
  return <output data-testid='probe'>{group === null ? 'none' : String(group.isExpanded)}</output>;
};

const TestGroup: FC<ActionControlGroupProps> = props => (
  <>
    <button data-testid='outside' type='button' />
    <ActionControlGroup data-testid='group' {...props}>
      <button data-testid='first' type='button' />
      <button data-testid='second' type='button' />
      <ExpansionProbe />
    </ActionControlGroup>
  </>
);

describe('ActionControlGroup', () => {
  beforeEach(() => {
    stubHoverCapability(true);
    stubFocusVisible(true);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('renders a presentation div carrying its group class before the caller className', () => {
    render(<TestGroup className='flex-col' />);
    expect(screen.getByTestId('group').tagName).toBe('DIV');
    expect(screen.getByTestId('group')).toHaveAttribute('role', 'presentation');
    expect(screen.getByTestId('group').className.split(' ')).toStrictEqual([
      'group/action-group',
      'flex-col',
    ]);
  });

  it('is collapsed with no data-expanded until something expands it', () => {
    render(<TestGroup />);
    expect(screen.getByTestId('group')).not.toHaveAttribute('data-expanded');
  });

  describe('pointer', () => {
    it.each(['mouse', 'pen'])(
      'expands on a %s pointer entering, and collapses on leaving',
      pointerType => {
        render(<TestGroup />);
        firePointer('pointerover', pointerType, screen.getByTestId('group'));
        expect(screen.getByTestId('group')).toHaveAttribute('data-expanded', '');
        firePointer('pointerout', pointerType, screen.getByTestId('group'));
        expect(screen.getByTestId('group')).not.toHaveAttribute('data-expanded');
      },
    );

    it('never expands for a touch pointer', () => {
      render(<TestGroup />);
      firePointer('pointerover', 'touch', screen.getByTestId('group'));
      expect(screen.getByTestId('group')).not.toHaveAttribute('data-expanded');
    });

    it('never expands when the device cannot hover', () => {
      stubHoverCapability(false);
      render(<TestGroup />);
      firePointer('pointerover', 'mouse', screen.getByTestId('group'));
      expect(screen.getByTestId('group')).not.toHaveAttribute('data-expanded');
    });

    it('still calls the caller pointer handlers', () => {
      const onPointerEnter = vi.fn();
      const onPointerLeave = vi.fn();
      render(<TestGroup onPointerEnter={onPointerEnter} onPointerLeave={onPointerLeave} />);
      firePointer('pointerover', 'touch', screen.getByTestId('group'));
      firePointer('pointerout', 'touch', screen.getByTestId('group'));
      expect(onPointerEnter).toHaveBeenCalledTimes(1);
      expect(onPointerLeave).toHaveBeenCalledTimes(1);
    });
  });

  describe('focus', () => {
    it('expands when a descendant takes focus-visible focus', () => {
      render(<TestGroup />);
      fireEvent.focus(screen.getByTestId('first'));
      expect(screen.getByTestId('group')).toHaveAttribute('data-expanded', '');
    });

    it('does not expand for focus that is not focus-visible', () => {
      stubFocusVisible(false);
      render(<TestGroup />);
      fireEvent.focus(screen.getByTestId('first'));
      expect(screen.getByTestId('group')).not.toHaveAttribute('data-expanded');
    });

    it('clears when focus moves to a descendant that is not focus-visible', () => {
      render(<TestGroup />);
      fireEvent.focus(screen.getByTestId('first'));
      stubFocusVisible(false);
      fireEvent.focus(screen.getByTestId('second'));
      expect(screen.getByTestId('group')).not.toHaveAttribute('data-expanded');
    });

    it('does not expand on focus when the device cannot hover', () => {
      stubHoverCapability(false);
      render(<TestGroup />);
      fireEvent.focus(screen.getByTestId('first'));
      expect(screen.getByTestId('group')).not.toHaveAttribute('data-expanded');
    });

    it('keeps the state while focus moves to another descendant', () => {
      render(<TestGroup />);
      fireEvent.focus(screen.getByTestId('first'));
      fireEvent.blur(screen.getByTestId('first'), { relatedTarget: screen.getByTestId('second') });
      expect(screen.getByTestId('group')).toHaveAttribute('data-expanded', '');
    });

    it.each<[string, () => HTMLElement | null]>([
      ['an element outside', () => screen.getByTestId('outside')],
      ['nowhere', () => null],
    ])('clears when focus leaves to %s', (_label, target) => {
      render(<TestGroup />);
      fireEvent.focus(screen.getByTestId('first'));
      fireEvent.blur(screen.getByTestId('first'), { relatedTarget: target() });
      expect(screen.getByTestId('group')).not.toHaveAttribute('data-expanded');
    });

    it('still calls the caller focus and blur handlers', () => {
      const onBlur = vi.fn();
      const onFocus = vi.fn();
      render(<TestGroup onBlur={onBlur} onFocus={onFocus} />);
      fireEvent.focus(screen.getByTestId('first'));
      fireEvent.blur(screen.getByTestId('first'));
      expect(onFocus).toHaveBeenCalledTimes(1);
      expect(onBlur).toHaveBeenCalledTimes(1);
    });
  });

  describe('isExpandable', () => {
    it.each<[string, () => void]>([
      [
        'a hovering pointer',
        () => {
          firePointer('pointerover', 'mouse', screen.getByTestId('group'));
        },
      ],
      [
        'focus-visible focus',
        () => {
          fireEvent.focus(screen.getByTestId('first'));
        },
      ],
    ])('stays collapsed under %s while false', (_label, interact) => {
      render(<TestGroup isExpandable={false} />);
      interact();
      expect(screen.getByTestId('group')).not.toHaveAttribute('data-expanded');
      expect(screen.getByTestId('probe')).toHaveTextContent('false');
    });

    it('collapses at once on turning false while hovered', () => {
      const { rerender } = render(<TestGroup />);
      firePointer('pointerover', 'mouse', screen.getByTestId('group'));
      rerender(<TestGroup isExpandable={false} />);
      expect(screen.getByTestId('group')).not.toHaveAttribute('data-expanded');
    });

    it('expands at once on turning true while hovered', () => {
      const { rerender } = render(<TestGroup isExpandable={false} />);
      firePointer('pointerover', 'mouse', screen.getByTestId('group'));
      rerender(<TestGroup isExpandable />);
      expect(screen.getByTestId('group')).toHaveAttribute('data-expanded', '');
    });
  });

  describe('useActionControlGroup', () => {
    it('returns null outside a group', () => {
      render(<ExpansionProbe />);
      expect(screen.getByTestId('probe')).toHaveTextContent('none');
    });

    it('reports isExpanded inside a group as it expands and collapses', () => {
      render(<TestGroup />);
      expect(screen.getByTestId('probe')).toHaveTextContent('false');
      firePointer('pointerover', 'mouse', screen.getByTestId('group'));
      expect(screen.getByTestId('probe')).toHaveTextContent('true');
      firePointer('pointerout', 'mouse', screen.getByTestId('group'));
      expect(screen.getByTestId('probe')).toHaveTextContent('false');
    });
  });
});
