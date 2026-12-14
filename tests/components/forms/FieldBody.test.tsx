import { configure, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { Field, FieldError, FieldHelperText } from '../../../src/components/forms';
import { FieldBody } from '../../../src/components/forms/FieldBody';

const MessageOffset = '[&>[data-slot=field-error],&>[data-slot=field-helper-text]]:pl-1.5';

interface MessageProps {
  readonly error?: string;
  readonly helperText?: string;
}

describe('field body structure', () => {
  beforeEach(() => {
    configure({ testIdAttribute: 'data-slot' });
  });

  afterEach(() => {
    configure({ testIdAttribute: 'data-testid' });
  });

  describe('FieldBody', () => {
    it('renders its children, then the message, in the field-body slot', () => {
      render(
        <FieldBody message={<span>Message</span>}>
          <input />
        </FieldBody>,
      );
      expect(screen.getByTestId('field-body')).toContainElement(screen.getByRole('textbox'));
      expect(screen.getByTestId('field-body')).toContainElement(screen.getByText('Message'));
      expect(screen.getByRole('textbox').compareDocumentPosition(screen.getByText('Message'))).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      );
    });

    it('keeps its own data-slot against a callers and merges a caller class', () => {
      render(
        <FieldBody className='my-body' data-slot='other'>
          <input />
        </FieldBody>,
      );
      expect(screen.getByTestId('field-body')).toHaveClass('my-body');
      expect(screen.queryByTestId('other')).toBeNull();
    });
  });

  describe('Field vertical structure', () => {
    it.each<[string, MessageProps]>([
      ['helper text', { helperText: 'Pick a name' }],
      ['an error', { error: 'Required' }],
      ['no message', {}],
    ])('holds the body, label and description in the field, with %s', (_label, message) => {
      render(
        <Field description='Shown to others' label='Name' {...message}>
          <input />
        </Field>,
      );
      expect(screen.getByTestId('field')).toContainElement(screen.getByTestId('field-body'));
      expect(screen.getByTestId('field')).toContainElement(screen.getByText('Name'));
      expect(screen.getByTestId('field')).toContainElement(screen.getByText('Shown to others'));
    });

    it.each<[string, MessageProps]>([
      ['helper text', { helperText: 'Pick a name' }],
      ['an error', { error: 'Required' }],
      ['no message', {}],
    ])('keeps the label and description outside the body, with %s', (_label, message) => {
      render(
        <Field description='Shown to others' label='Name' {...message}>
          <input />
        </Field>,
      );
      expect(screen.getByTestId('field-body')).not.toContainElement(screen.getByText('Name'));
      expect(screen.getByTestId('field-body')).not.toContainElement(
        screen.getByText('Shown to others'),
      );
      expect(screen.getByTestId('field-body')).toContainElement(screen.getByRole('textbox'));
      expect(
        screen
          .getByText('Shown to others')
          .compareDocumentPosition(screen.getByTestId('field-body')),
      ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    });

    it('keeps the same body element around the control when an error appears', () => {
      const { rerender } = render(
        <Field label='Name'>
          <input />
        </Field>,
      );
      const body = screen.getByTestId('field-body');
      expect(body).toContainElement(screen.getByRole('textbox'));
      rerender(
        <Field error='Required' label='Name'>
          <input />
        </Field>,
      );
      expect(screen.getByTestId('field-body')).toBe(body);
      expect(body).toContainElement(screen.getByRole('textbox'));
      expect(body).toContainElement(screen.getByRole('alert'));
    });

    it.each<[string, MessageProps, string]>([
      ['helper text', { helperText: 'Pick a name' }, 'Pick a name'],
      ['the error', { error: 'Required' }, 'Required'],
    ])('puts %s inside the body, after the control', (_label, message, text) => {
      render(
        <Field label='Name' {...message}>
          <input />
        </Field>,
      );
      expect(screen.getByTestId('field-body')).toContainElement(screen.getByText(text));
      expect(screen.getByRole('textbox').compareDocumentPosition(screen.getByText(text))).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      );
    });

    it('gives the body the offset its error and helper text take', () => {
      render(
        <Field error='Required' label='Name'>
          <input />
        </Field>,
      );
      expect(screen.getByTestId('field-body')).toHaveClass(MessageOffset);
    });
  });

  describe('Field horizontal structure', () => {
    it.each<[string, MessageProps]>([
      ['helper text', { helperText: 'Pick a name' }],
      ['an error', { error: 'Required' }],
      ['no message', {}],
    ])('holds the row inside the body, with %s', (_label, message) => {
      render(
        <Field label='Name' orientation='horizontal' {...message}>
          <input />
        </Field>,
      );
      expect(screen.getByTestId('field')).toContainElement(screen.getByTestId('field-body'));
      expect(screen.getByTestId('field-body')).toContainElement(screen.getByTestId('field-row'));
      expect(screen.getByTestId('field-row')).toContainElement(screen.getByText('Name'));
      expect(screen.getByTestId('field-row')).toContainElement(screen.getByRole('textbox'));
    });

    it.each<[string, MessageProps, string]>([
      ['helper text', { helperText: 'Pick a name' }, 'Pick a name'],
      ['the error', { error: 'Required' }, 'Required'],
    ])('puts %s in the body, outside the row', (_label, message, text) => {
      render(
        <Field label='Name' orientation='horizontal' {...message}>
          <input />
        </Field>,
      );
      expect(screen.getByTestId('field-body')).toContainElement(screen.getByText(text));
      expect(screen.getByTestId('field-row')).not.toContainElement(screen.getByText(text));
    });

    it('gives the body no offset for its error and helper text', () => {
      render(
        <Field error='Required' label='Name' orientation='horizontal'>
          <input />
        </Field>,
      );
      expect(screen.getByTestId('field-body')).not.toHaveClass(MessageOffset);
    });
  });
});

describe('FieldMessage offset', () => {
  it('gives the error and the helper text the typography and no offset of their own', () => {
    render(
      <>
        <FieldHelperText>Pick a name</FieldHelperText>
        <FieldError>Required</FieldError>
      </>,
    );
    const classes = ['text-xs', 'leading-3.5', 'font-normal'];
    expect(screen.getByText('Pick a name')).toHaveClass(...classes);
    expect(screen.getByRole('alert')).toHaveClass(...classes);
    expect(screen.getByText('Pick a name').className).not.toContain('pl-1.5');
    expect(screen.getByRole('alert').className).not.toContain('pl-1.5');
  });

  it('no longer carries a group-data orientation class', () => {
    render(
      <>
        <FieldHelperText>Pick a name</FieldHelperText>
        <FieldError>Required</FieldError>
      </>,
    );
    expect(screen.getByText('Pick a name').className).not.toContain('group-data-');
    expect(screen.getByRole('alert').className).not.toContain('group-data-');
  });
});
