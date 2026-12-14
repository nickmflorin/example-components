import { configure, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { FieldControlSide, FieldLabel } from '../../../src/components/forms';
import { FieldRow } from '../../../src/components/forms/FieldRow';

describe('FieldRow', () => {
  beforeEach(() => {
    configure({ testIdAttribute: 'data-slot' });
  });

  afterEach(() => {
    configure({ testIdAttribute: 'data-testid' });
  });

  it('renders the row slot with its size and control side, with no field around it', () => {
    render(
      <FieldRow label={<FieldLabel>Name</FieldLabel>}>
        <input />
      </FieldRow>,
    );
    const row = screen.getByTestId('field-row');
    expect(row).toHaveAttribute('data-field-size', 'md');
    expect(row).toHaveAttribute('data-control-side', FieldControlSide.Left);
    expect(row).toHaveClass('field-control-scope');
    expect(screen.queryByTestId('field')).toBeNull();
  });

  it('takes a size and a control side', () => {
    render(
      <FieldRow
        controlSide={FieldControlSide.Right}
        label={<FieldLabel>Name</FieldLabel>}
        size='lg'
      >
        <input />
      </FieldRow>,
    );
    expect(screen.getByTestId('field-row')).toHaveAttribute('data-field-size', 'lg');
    expect(screen.getByTestId('field-row')).toHaveAttribute(
      'data-control-side',
      FieldControlSide.Right,
    );
  });

  it('puts the control before the label column by default', () => {
    render(
      <FieldRow description={<p>Shown to others</p>} label={<FieldLabel>Name</FieldLabel>}>
        <input />
      </FieldRow>,
    );
    const label = screen.getByText('Name');
    expect(screen.getByRole('textbox').compareDocumentPosition(label)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(label.compareDocumentPosition(screen.getByText('Shown to others'))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it('puts the control after the label column for the right side', () => {
    render(
      <FieldRow
        controlSide={FieldControlSide.Right}
        description={<p>Shown to others</p>}
        label={<FieldLabel>Name</FieldLabel>}
      >
        <input />
      </FieldRow>,
    );
    const description = screen.getByText('Shown to others');
    expect(screen.getByText('Name').compareDocumentPosition(description)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(description.compareDocumentPosition(screen.getByRole('textbox'))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it('gives the label the alignment class and keeps the class the caller put on it', () => {
    render(
      <FieldRow label={<FieldLabel className='my-label'>Name</FieldLabel>}>
        <input />
      </FieldRow>,
    );
    expect(screen.getByText('Name')).toHaveClass('field-label-align', 'my-label');
  });

  it('contains the label, the description and the control', () => {
    render(
      <FieldRow description={<p>Shown to others</p>} label={<FieldLabel>Name</FieldLabel>}>
        <input />
      </FieldRow>,
    );
    const row = screen.getByTestId('field-row');
    expect(row).toContainElement(screen.getByText('Name'));
    expect(row).toContainElement(screen.getByText('Shown to others'));
    expect(row).toContainElement(screen.getByRole('textbox'));
  });

  it('puts the message in the body, after the row and outside it', () => {
    render(
      <FieldRow label={<FieldLabel>Name</FieldLabel>} message={<p>Pick a name</p>}>
        <input />
      </FieldRow>,
    );
    const message = screen.getByText('Pick a name');
    expect(screen.getByTestId('field-body')).toContainElement(screen.getByTestId('field-row'));
    expect(screen.getByTestId('field-body')).toContainElement(message);
    expect(screen.getByTestId('field-row')).not.toContainElement(message);
    expect(screen.getByTestId('field-row').compareDocumentPosition(message)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });
});
