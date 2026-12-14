import type { FC, ReactNode } from 'react';

import { render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import { ControlSize } from '../../../src/appearance/enums';
import { Field } from '../../../src/components/forms';
import { Input } from '../../../src/components/input/Input';
import { SegmentedControl } from '../../../src/components/input/segmented-control/SegmentedControl';
import { SegmentedControlButton } from '../../../src/components/input/segmented-control/SegmentedControlButton';
import {
  Select,
  SelectTrigger,
  SelectValue,
} from '../../../src/components/input/select/legacy/Select';
import { Textarea } from '../../../src/components/input/text/textarea/Textarea';

interface TestFieldProps {
  readonly children: ReactNode;
  readonly size?: ControlSize;
}

const TestField: FC<TestFieldProps> = ({ children, ...props }) => (
  <Field {...props} description='Shown to others' error='Required' label='Name'>
    {children}
  </Field>
);

interface OwnSizeProps {
  readonly size?: ControlSize;
}

type SizeCase = [string, ControlSize, OwnSizeProps, ControlSize];

const SizeCases: SizeCase[] = [
  ['takes the size of the field', ControlSize.Lg, {}, ControlSize.Lg],
  [
    'keeps its own size over the size of the field',
    ControlSize.Lg,
    { size: ControlSize.Xs },
    ControlSize.Xs,
  ],
];

const OwnDescribedBy = /^own-hint \S+ \S+$/;

describe('Input in a field', () => {
  it('is labelled by the label and takes the control id', () => {
    render(
      <TestField>
        <Input />
      </TestField>,
    );
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveAttribute(
      'id',
      screen.getByText('Name').getAttribute('for'),
    );
    expect(screen.getByLabelText('Name')).toBe(screen.getByRole('textbox'));
  });

  it('is described by the description then the message', () => {
    render(
      <TestField>
        <Input />
      </TestField>,
    );
    expect(screen.getByRole('textbox')).toHaveAttribute(
      'aria-describedby',
      `${screen.getByText('Shown to others').id} ${screen.getByRole('alert').id}`,
    );
  });

  it('joins its own aria-describedby with the field', () => {
    render(
      <TestField>
        <Input aria-describedby='own-hint' />
      </TestField>,
    );
    expect(screen.getByRole('textbox')).toHaveAttribute(
      'aria-describedby',
      expect.stringMatching(OwnDescribedBy),
    );
  });

  it('is invalid when the field has an error', () => {
    render(
      <TestField>
        <Input />
      </TestField>,
    );
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
  });

  it('keeps its own id over the control id', () => {
    render(
      <TestField>
        <Input id='own-id' />
      </TestField>,
    );
    expect(screen.getByRole('textbox')).toHaveAttribute('id', 'own-id');
  });

  it.each(SizeCases)(
    '%s and reports it as the control size',
    (_label, fieldSize, ownProps, expected) => {
      render(
        <TestField size={fieldSize}>
          <Input {...ownProps} />
        </TestField>,
      );
      expect(screen.getByRole('textbox')).toHaveAttribute('data-control-size', expected);
    },
  );

  it('sets the native size from htmlSize and never from the control size', () => {
    render(
      <TestField size={ControlSize.Lg}>
        <Input htmlSize={20} />
      </TestField>,
    );
    expect(screen.getByRole('textbox')).toHaveAttribute('size', '20');
    expect(screen.getByRole('textbox')).toHaveAttribute('data-control-size', 'lg');
  });

  it('has no native size attribute without htmlSize', () => {
    render(
      <TestField size={ControlSize.Lg}>
        <Input />
      </TestField>,
    );
    expect(screen.getByRole('textbox')).not.toHaveAttribute('size');
  });
});

describe('Textarea in a field', () => {
  it('is labelled by the label and takes the control id', () => {
    render(
      <TestField>
        <Textarea />
      </TestField>,
    );
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveAttribute(
      'id',
      screen.getByText('Name').getAttribute('for'),
    );
  });

  it('is described by the description then the message', () => {
    render(
      <TestField>
        <Textarea />
      </TestField>,
    );
    expect(screen.getByRole('textbox')).toHaveAttribute(
      'aria-describedby',
      `${screen.getByText('Shown to others').id} ${screen.getByRole('alert').id}`,
    );
  });

  it('joins its own aria-describedby with the field', () => {
    render(
      <TestField>
        <Textarea aria-describedby='own-hint' />
      </TestField>,
    );
    expect(screen.getByRole('textbox')).toHaveAttribute(
      'aria-describedby',
      expect.stringMatching(OwnDescribedBy),
    );
  });

  it('is invalid when the field has an error', () => {
    render(
      <TestField>
        <Textarea />
      </TestField>,
    );
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
  });

  it('keeps its own id over the control id', () => {
    render(
      <TestField>
        <Textarea id='own-id' />
      </TestField>,
    );
    expect(screen.getByRole('textbox')).toHaveAttribute('id', 'own-id');
  });

  it('carries neither a size attribute nor a control size', () => {
    render(
      <TestField size={ControlSize.Lg}>
        <Textarea />
      </TestField>,
    );
    expect(screen.getByRole('textbox')).not.toHaveAttribute('size');
    expect(screen.getByRole('textbox')).not.toHaveAttribute('data-control-size');
  });
});

describe('SelectTrigger in a field', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
    Element.prototype.hasPointerCapture = vi.fn(() => false);
    Element.prototype.releasePointerCapture = vi.fn();
    global.ResizeObserver = class {
      disconnect = vi.fn();
      observe = vi.fn();
      unobserve = vi.fn();
    };
  });

  it('is labelled by the label and takes the control id', () => {
    render(
      <TestField>
        <Select>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
        </Select>
      </TestField>,
    );
    expect(screen.getByRole('combobox', { name: 'Name' })).toHaveAttribute(
      'id',
      screen.getByText('Name').getAttribute('for'),
    );
  });

  it('is described by the description then the message', () => {
    render(
      <TestField>
        <Select>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
        </Select>
      </TestField>,
    );
    expect(screen.getByRole('combobox')).toHaveAttribute(
      'aria-describedby',
      `${screen.getByText('Shown to others').id} ${screen.getByRole('alert').id}`,
    );
  });

  it('joins its own aria-describedby with the field', () => {
    render(
      <TestField>
        <Select>
          <SelectTrigger aria-describedby='own-hint'>
            <SelectValue />
          </SelectTrigger>
        </Select>
      </TestField>,
    );
    expect(screen.getByRole('combobox')).toHaveAttribute(
      'aria-describedby',
      expect.stringMatching(OwnDescribedBy),
    );
  });

  it('is invalid when the field has an error', () => {
    render(
      <TestField>
        <Select>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
        </Select>
      </TestField>,
    );
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-invalid', 'true');
  });

  it('keeps its own id over the control id', () => {
    render(
      <TestField>
        <Select>
          <SelectTrigger id='own-id'>
            <SelectValue />
          </SelectTrigger>
        </Select>
      </TestField>,
    );
    expect(screen.getByRole('combobox')).toHaveAttribute('id', 'own-id');
  });

  it.each(SizeCases)('%s, reports it, and draws at it', (_label, fieldSize, ownProps, expected) => {
    render(
      <TestField size={fieldSize}>
        <Select>
          <SelectTrigger {...ownProps}>
            <SelectValue />
          </SelectTrigger>
        </Select>
      </TestField>,
    );
    expect(screen.getByRole('combobox')).toHaveAttribute('data-control-size', expected);
    expect(screen.getByRole('combobox')).toHaveAttribute('data-size', expected);
  });
});

describe('SegmentedControl in a field', () => {
  it('names the group by the label and gives it the control id', () => {
    render(
      <TestField>
        <SegmentedControl aria-label='Items shown' value='all'>
          <SegmentedControlButton label='All' value='all' />
        </SegmentedControl>
      </TestField>,
    );
    expect(screen.getByRole('group', { name: 'Name' })).toHaveAttribute(
      'id',
      screen.getByText('Name').getAttribute('for'),
    );
  });

  it('is described by the description then the message', () => {
    render(
      <TestField>
        <SegmentedControl aria-label='Items shown' value='all'>
          <SegmentedControlButton label='All' value='all' />
        </SegmentedControl>
      </TestField>,
    );
    expect(screen.getByRole('group')).toHaveAttribute(
      'aria-describedby',
      `${screen.getByText('Shown to others').id} ${screen.getByRole('alert').id}`,
    );
  });

  it('joins its own aria-describedby with the field', () => {
    render(
      <TestField>
        <SegmentedControl aria-describedby='own-hint' aria-label='Items shown' value='all'>
          <SegmentedControlButton label='All' value='all' />
        </SegmentedControl>
      </TestField>,
    );
    expect(screen.getByRole('group')).toHaveAttribute(
      'aria-describedby',
      expect.stringMatching(OwnDescribedBy),
    );
  });

  it('never takes aria-invalid, even when the field is invalid', () => {
    render(
      <TestField>
        <SegmentedControl aria-label='Items shown' value='all'>
          <SegmentedControlButton label='All' value='all' />
        </SegmentedControl>
      </TestField>,
    );
    expect(screen.getByRole('group')).not.toHaveAttribute('aria-invalid');
  });

  it('keeps its own id over the control id', () => {
    render(
      <TestField>
        <SegmentedControl aria-label='Items shown' id='own-id' value='all'>
          <SegmentedControlButton label='All' value='all' />
        </SegmentedControl>
      </TestField>,
    );
    expect(screen.getByRole('group')).toHaveAttribute('id', 'own-id');
  });

  it.each(SizeCases)(
    '%s, reports it, and sizes its segments',
    (_label, fieldSize, ownProps, expected) => {
      render(
        <TestField size={fieldSize}>
          <SegmentedControl {...ownProps} aria-label='Items shown' value='all'>
            <SegmentedControlButton label='All' value='all' />
          </SegmentedControl>
        </TestField>,
      );
      expect(screen.getByRole('group')).toHaveAttribute('data-control-size', expected);
      expect(screen.getByRole('button', { name: 'All' })).toHaveClass(`h-control-${expected}`);
    },
  );

  it('stays at the small size outside a field, with no control size reported', () => {
    render(
      <SegmentedControl aria-label='Items shown' value='all'>
        <SegmentedControlButton label='All' value='all' />
      </SegmentedControl>,
    );
    expect(screen.getByRole('group')).not.toHaveAttribute('data-control-size');
    expect(screen.getByRole('button', { name: 'All' })).toHaveClass('h-control-sm');
  });
});
