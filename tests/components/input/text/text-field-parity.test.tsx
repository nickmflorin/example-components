import type { FC } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { InputGroup } from '../../../../src/components/input/group/InputGroup';
import { InputGroupInput } from '../../../../src/components/input/group/InputGroupInput';
import { Input } from '../../../../src/components/input/Input';
import { Textarea } from '../../../../src/components/input/text/textarea/Textarea';

const SharedSurfaceClasses = [
  'rounded-md',
  'bg-input-background',
  'shadow-xs',
  'outline-solid',
  'outline-1',
  'outline-offset-[-1px]',
  'outline-border',
  'transition-[color,box-shadow,outline-color]',
];

const SelfOutlineClasses = [
  'control-hover:outline-primary/40',
  'not-aria-invalid:focus-visible:outline-[1.5px]',
  'not-aria-invalid:focus-visible:outline-offset-[-1.5px]',
  'not-aria-invalid:focus-visible:outline-primary/60',
  'not-aria-invalid:aria-expanded:outline-[1.5px]',
  'not-aria-invalid:aria-expanded:outline-offset-[-1.5px]',
  'not-aria-invalid:aria-expanded:outline-primary/60',
  'not-disabled:not-aria-invalid:active:outline-[1.5px]',
  'not-disabled:not-aria-invalid:active:outline-offset-[-1.5px]',
  'not-disabled:not-aria-invalid:active:outline-primary/60',
  'aria-invalid:outline-[1.5px]',
  'aria-invalid:outline-offset-[-1.5px]',
  'aria-invalid:outline-destructive',
];

const ControlHover = 'not-has-[:focus-visible,[aria-invalid=true]]:hover:';

const ControlFocus = 'has-[[data-slot=input-group-control]:focus-visible]:';

const ControlInvalid = 'has-[[data-slot][aria-invalid=true]]:';

const ControlOutlineClasses = [
  `${ControlHover}outline-primary/40`,
  `${ControlFocus}outline-[1.5px]`,
  `${ControlFocus}outline-offset-[-1.5px]`,
  'has-[[data-slot=input-group-control]:focus-visible:not([aria-invalid=true])]:outline-primary/60',
  `${ControlInvalid}outline-[1.5px]`,
  `${ControlInvalid}outline-offset-[-1.5px]`,
  `${ControlInvalid}outline-destructive`,
];

const RetiredClasses = [
  'border-input-border',
  'border-input',
  'outline-none',
  'not-disabled:hover:border-primary/50',
  'focus-visible:ring-2',
  'aria-invalid:ring-destructive/20',
  'has-[[data-slot=input-group-control]:focus-visible]:ring-2',
  'has-[[data-slot][aria-invalid=true]]:ring-destructive/20',
];

const tokensOf = (testId: string): readonly string[] =>
  screen.getByTestId(testId).className.split(' ');

const TestTextFields: FC = () => (
  <>
    <Input data-testid='input' />
    <Textarea data-testid='textarea' />
    <InputGroup data-testid='group'>
      <InputGroupInput placeholder='Grouped' />
    </InputGroup>
  </>
);

describe('text field parity', () => {
  it.each([['input'], ['textarea'], ['group']])(
    'draws the %s on the shared corners, fill, elevation and resting outline',
    testId => {
      render(<TestTextFields />);
      expect(screen.getByTestId(testId)).toHaveClass(...SharedSurfaceClasses);
    },
  );

  it.each([['input'], ['textarea']])(
    'outlines the %s in gold on hover, focus, open and press, and in red when invalid',
    testId => {
      render(<TestTextFields />);
      expect(screen.getByTestId(testId)).toHaveClass(...SelfOutlineClasses);
    },
  );

  it.each([['input'], ['textarea']])(
    'gives the %s its hover through the control-hover guard, not a chain of its own',
    testId => {
      render(<TestTextFields />);
      expect(tokensOf(testId).some(token => token.includes('hover:outline-ring'))).toBe(false);
      expect(tokensOf(testId).some(token => token.startsWith('not-focus-visible:'))).toBe(false);
      expect(screen.getByTestId(testId)).toHaveClass('control-hover:outline-primary/40');
    },
  );

  it('outlines the group in gold on hover and focus, and in red when invalid', () => {
    render(<TestTextFields />);
    expect(screen.getByTestId('group')).toHaveClass(...ControlOutlineClasses);
  });

  it.each([['input'], ['textarea'], ['group']])(
    'draws no outline color of the %s from the ring token',
    testId => {
      render(<TestTextFields />);
      expect(tokensOf(testId).some(token => token.endsWith('outline-ring'))).toBe(false);
    },
  );

  it('sets no important modifier on any class of the group, so a caller can override it', () => {
    render(<TestTextFields />);
    expect(tokensOf('group').some(token => token.endsWith('!'))).toBe(false);
  });

  it.each([['input'], ['textarea'], ['group']])(
    'draws the %s with none of the retired border, ring or outline-none classes',
    testId => {
      render(<TestTextFields />);
      for (const retired of RetiredClasses) {
        expect(screen.getByTestId(testId)).not.toHaveClass(retired);
      }
    },
  );

  it.each([['input'], ['textarea'], ['group']])(
    'draws the %s with no ring utility and no 2px outline anywhere',
    testId => {
      render(<TestTextFields />);
      expect(tokensOf(testId).some(token => /(^|:)ring/.test(token))).toBe(false);
      expect(tokensOf(testId).some(token => token.endsWith('outline-2'))).toBe(false);
    },
  );

  it.each([['input'], ['textarea'], ['group']])(
    'draws the %s with a solid outline at rest, so its states only recolor and resize it',
    testId => {
      render(<TestTextFields />);
      expect(screen.getByTestId(testId)).toHaveClass('outline-solid', 'outline-border');
    },
  );

  it.each([['textarea'], ['group']])('gives the %s no dark-mode fill of its own', testId => {
    render(<TestTextFields />);
    expect(screen.getByTestId(testId)).not.toHaveClass('dark:bg-input-background');
    expect(screen.getByTestId(testId)).not.toHaveClass('dark:bg-input/30');
  });
});
