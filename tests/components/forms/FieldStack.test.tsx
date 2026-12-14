import { configure, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { FieldDescription, FieldLabel } from '../../../src/components/forms';
import { FieldStack } from '../../../src/components/forms/FieldStack';

const LabelGroupClasses = 'flex flex-col gap-2';

const MessageOffset = '[&>[data-slot=field-error],&>[data-slot=field-helper-text]]:pl-1.5';

const isLabelGroup = (_content: string, element: Element | null): boolean =>
  element?.className === LabelGroupClasses;

describe('FieldStack', () => {
  beforeEach(() => {
    configure({ testIdAttribute: 'data-slot' });
  });

  afterEach(() => {
    configure({ testIdAttribute: 'data-testid' });
  });

  it('groups the label and the description, outside the body, when a description renders', () => {
    render(
      <FieldStack
        description={<FieldDescription>Shown to others</FieldDescription>}
        label={<FieldLabel>Name</FieldLabel>}
      >
        <input />
      </FieldStack>,
    );
    const group = screen.getByText(isLabelGroup);
    expect(within(group).getByText('Name')).toHaveAttribute('data-slot', 'field-label');
    expect(within(group).getByText('Shown to others')).toHaveAttribute(
      'data-slot',
      'field-description',
    );
    expect(group).not.toContainElement(screen.getByTestId('field-body'));
  });

  it.each<[string, string | undefined]>([
    ['absent', undefined],
    ['blank', ''],
  ])('renders the label with no group around it when the description is %s', (_label, text) => {
    render(
      <FieldStack description={text} label={<FieldLabel>Name</FieldLabel>}>
        <input />
      </FieldStack>,
    );
    expect(screen.queryByText(isLabelGroup)).toBeNull();
    expect(screen.getByText('Name')).toHaveAttribute('data-slot', 'field-label');
  });

  it('puts the children, then the message, in a body that offsets the message', () => {
    render(
      <FieldStack label={<FieldLabel>Name</FieldLabel>} message={<p>Pick a name</p>}>
        <input />
      </FieldStack>,
    );
    const body = screen.getByTestId('field-body');
    expect(body).toHaveClass(MessageOffset);
    expect(body).toContainElement(screen.getByRole('textbox'));
    expect(body).toContainElement(screen.getByText('Pick a name'));
    expect(body).not.toContainElement(screen.getByText('Name'));
    expect(
      screen.getByRole('textbox').compareDocumentPosition(screen.getByText('Pick a name')),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });
});
