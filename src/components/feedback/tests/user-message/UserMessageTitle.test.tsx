import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { UserMessageAlignment, UserMessageDensity } from '../../user-message/types';

import { Status } from '../../../../appearance/enums';
import { UserMessageContext } from '../../user-message/context';
import { UserMessageTitle } from '../../user-message/UserMessageTitle';

const StatusColors = [
  'text-empty-title',
  'text-error-title',
  'text-info-title',
  'text-success-title',
  'text-warning-title',
];

describe('UserMessageTitle', () => {
  it('renders its children as a paragraph rather than a heading', () => {
    render(<UserMessageTitle>Session couldn&apos;t start</UserMessageTitle>);
    expect(screen.getByRole('paragraph')).toHaveTextContent("Session couldn't start");
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });

  it('renders as the element it is handed, with that element classes winning over its own', () => {
    render(
      <UserMessageTitle render={<h3 className='text-2xl' />}>
        Session couldn&apos;t start
      </UserMessageTitle>,
    );
    const heading = screen.getByRole('heading', { level: 3 });
    expect(heading).toHaveTextContent("Session couldn't start");
    expect(heading).toHaveClass('text-2xl', 'font-semibold');
    expect(heading).not.toHaveClass('text-base');
  });

  it.each<[string, string | undefined, string]>([
    ['the id its message hands down', undefined, 'message-title'],
    ['an id of its own over the one its message hands down', 'own-title', 'own-title'],
  ])('carries %s', (_label, id, expected) => {
    render(
      <UserMessageContext
        value={{ alignment: 'center', density: 'md', isTinted: true, titleId: 'message-title' }}
      >
        <UserMessageTitle id={id}>Session couldn&apos;t start</UserMessageTitle>
      </UserMessageContext>,
    );
    expect(screen.getByRole('paragraph')).toHaveAttribute('id', expected);
  });

  it.each<[UserMessageDensity, string[], string]>([
    ['sm', ['text-sm', 'font-semibold'], 'text-base'],
    ['md', ['text-base', 'font-semibold'], 'text-lg'],
    ['lg', ['text-lg', 'font-bold'], 'text-base'],
  ])('sets its type for a %s message', (density, present, absent) => {
    render(
      <UserMessageContext value={{ alignment: 'center', density, isTinted: true }}>
        <UserMessageTitle>Session couldn&apos;t start</UserMessageTitle>
      </UserMessageContext>,
    );
    const title = screen.getByRole('paragraph');
    expect(title).toHaveClass(...present);
    expect(title).not.toHaveClass(absent);
  });

  it.each<[UserMessageAlignment, string]>([
    ['center', 'text-center'],
    ['left', 'text-left'],
  ])('aligns its text in a %s message', (alignment, text) => {
    render(
      <UserMessageContext value={{ alignment, density: 'md', isTinted: true }}>
        <UserMessageTitle>Session couldn&apos;t start</UserMessageTitle>
      </UserMessageContext>,
    );
    expect(screen.getByRole('paragraph')).toHaveClass(text);
  });

  it('takes the layout it names over the one its message hands down', () => {
    render(
      <UserMessageContext value={{ alignment: 'center', density: 'sm', isTinted: true }}>
        <UserMessageTitle alignment='left' density='lg'>
          Session couldn&apos;t start
        </UserMessageTitle>
      </UserMessageContext>,
    );
    const title = screen.getByRole('paragraph');
    expect(title).toHaveClass('text-lg', 'text-left');
    expect(title).not.toHaveClass('text-sm');
    expect(title).not.toHaveClass('text-center');
  });

  it('takes the layout it names outside a message', () => {
    render(
      <UserMessageTitle alignment='left' density='sm'>
        Session couldn&apos;t start
      </UserMessageTitle>,
    );
    expect(screen.getByRole('paragraph')).toHaveClass('text-sm', 'text-left');
  });

  it('is centred at the medium size outside a message, with no id', () => {
    render(<UserMessageTitle>Session couldn&apos;t start</UserMessageTitle>);
    const title = screen.getByRole('paragraph');
    expect(title).toHaveClass('text-base', 'text-center');
    expect(title).not.toHaveAttribute('id');
  });

  it.each<[`${Status}`, string]>([
    ['empty', 'text-empty-title'],
    ['error', 'text-error-title'],
    ['info', 'text-info-title'],
    ['success', 'text-success-title'],
    ['warning', 'text-warning-title'],
  ])('wears the %s colour in a tinted message', (status, color) => {
    render(
      <UserMessageContext value={{ alignment: 'center', density: 'md', isTinted: true, status }}>
        <UserMessageTitle>Session couldn&apos;t start</UserMessageTitle>
      </UserMessageContext>,
    );
    expect(screen.getByRole('paragraph')).toHaveClass(color);
  });

  it.each(Object.values(Status))('wears no %s colour in a message with a neutral tone', status => {
    render(
      <UserMessageContext value={{ alignment: 'center', density: 'md', isTinted: false, status }}>
        <UserMessageTitle>Session couldn&apos;t start</UserMessageTitle>
      </UserMessageContext>,
    );
    const title = screen.getByRole('paragraph');
    for (const color of StatusColors) {
      expect(title).not.toHaveClass(color);
    }
  });

  it('wears no colour outside a message', () => {
    render(<UserMessageTitle>Session couldn&apos;t start</UserMessageTitle>);
    const title = screen.getByRole('paragraph');
    for (const color of StatusColors) {
      expect(title).not.toHaveClass(color);
    }
  });

  it('merges the caller class onto its root and forwards the rest of its props', () => {
    render(
      <UserMessageTitle className='text-2xl' data-testid='title' id='session-error-title'>
        Session couldn&apos;t start
      </UserMessageTitle>,
    );
    const title = screen.getByTestId('title');
    expect(title).toHaveClass('text-2xl', 'font-semibold');
    expect(title).not.toHaveClass('text-base');
    expect(title).toHaveAttribute('id', 'session-error-title');
  });
});
