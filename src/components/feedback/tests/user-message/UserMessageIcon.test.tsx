import type { FC } from 'react';

import { render, screen } from '@testing-library/react';
import { Plug } from 'lucide-react';
import { describe, expect, it } from 'vitest';

import type { UserMessageAlignment, UserMessageDensity } from '../../user-message/types';
import type { UserMessageIconProps } from '../../user-message/UserMessageIcon';

import { Status } from '../../../../appearance/enums';
import { UserMessageContext } from '../../user-message/context';
import { UserMessageIcon } from '../../user-message/UserMessageIcon';

const TestUserMessageIcon: FC<UserMessageIconProps> = props => (
  <div data-testid='host'>
    <UserMessageIcon {...props} />
  </div>
);

describe('UserMessageIcon', () => {
  describe('in a circle', () => {
    it.each<[`${Status}`, string, string]>([
      ['empty', 'lucide-ghost', 'bg-empty-subtle'],
      ['error', 'lucide-unplug', 'bg-error-subtle'],
      ['info', 'lucide-lightbulb', 'bg-info-subtle'],
      ['success', 'lucide-check', 'bg-success-subtle'],
      ['warning', 'lucide-siren', 'bg-warning-subtle'],
    ])('draws the %s glyph in its own tint', (status, glyph, tint) => {
      render(<UserMessageIcon data-testid='badge' isCircled status={status} />);
      const badge = screen.getByTestId('badge');
      expect(badge).toContainHTML(glyph);
      expect(badge).toHaveClass(tint, 'rounded-full');
    });

    it.each(Object.values(Status))(
      'draws a %s badge in the neutral tint, keeping its glyph, when the message is not tinted',
      status => {
        render(
          <UserMessageContext
            value={{ alignment: 'center', density: 'md', isTinted: false, status }}
          >
            <UserMessageIcon data-testid='badge' isCircled status={status} />
          </UserMessageContext>,
        );
        const badge = screen.getByTestId('badge');
        expect(badge).toContainHTML('lucide');
        expect(badge).toHaveClass('bg-muted', 'text-muted-foreground', 'ring-border');
      },
    );

    it.each<[UserMessageAlignment, UserMessageDensity, string]>([
      ['center', 'sm', 'h-8'],
      ['center', 'md', 'h-11'],
      ['center', 'lg', 'h-14'],
      ['left', 'sm', 'h-5'],
      ['left', 'md', 'h-7'],
      ['left', 'lg', 'h-9'],
    ])('sets the height of the circle for a %s %s message', (alignment, density, height) => {
      render(
        <UserMessageContext value={{ alignment, density, isTinted: true }}>
          <UserMessageIcon data-testid='badge' isCircled status='warning' />
        </UserMessageContext>,
      );
      expect(screen.getByTestId('badge')).toHaveClass(height);
    });

    it('draws the icon it is given in place of the status glyph, in the status tint', () => {
      render(<UserMessageIcon data-testid='badge' icon={Plug} isCircled status='error' />);
      const badge = screen.getByTestId('badge');
      expect(badge).toContainHTML('lucide-plug');
      expect(badge).not.toContainHTML('lucide-unplug');
      expect(badge).toHaveClass('bg-error-subtle');
    });

    it('wears a neutral tint with no status', () => {
      render(<UserMessageIcon data-testid='badge' icon={Plug} isCircled />);
      expect(screen.getByTestId('badge')).toHaveClass('bg-muted', 'text-muted-foreground');
    });

    it('merges the caller class onto the circle', () => {
      render(<UserMessageIcon className='h-12' data-testid='badge' isCircled status='info' />);
      const badge = screen.getByTestId('badge');
      expect(badge).toHaveClass('h-12', 'rounded-full');
      expect(badge).not.toHaveClass('h-11');
    });
  });

  describe('bare', () => {
    it.each<[`${Status}`, string]>([
      ['empty', 'text-empty-vivid'],
      ['error', 'text-error-vivid'],
      ['info', 'text-info-vivid'],
      ['success', 'text-success-vivid'],
      ['warning', 'text-warning-vivid'],
    ])('draws the %s glyph in its colour with no circle behind it', (status, color) => {
      render(<UserMessageIcon data-testid='badge' status={status} />);
      const badge = screen.getByTestId('badge');
      expect(badge).toHaveClass(color);
      expect(badge).not.toHaveClass('rounded-full');
    });

    it.each(Object.values(Status))(
      'draws a %s glyph in the muted colour when not tinted',
      status => {
        render(
          <UserMessageContext
            value={{ alignment: 'center', density: 'md', isTinted: false, status }}
          >
            <UserMessageIcon data-testid='badge' status={status} />
          </UserMessageContext>,
        );
        expect(screen.getByTestId('badge')).toHaveClass('text-muted-foreground');
      },
    );

    it.each<[UserMessageAlignment, UserMessageDensity, string]>([
      ['center', 'sm', 'h-5'],
      ['center', 'md', 'h-7'],
      ['center', 'lg', 'h-9'],
      ['left', 'sm', 'h-4'],
      ['left', 'md', 'h-5'],
      ['left', 'lg', 'h-6'],
    ])('sets the height of the glyph for a %s %s message', (alignment, density, height) => {
      render(
        <UserMessageContext value={{ alignment, density, isTinted: true }}>
          <UserMessageIcon data-testid='badge' status='warning' />
        </UserMessageContext>,
      );
      expect(screen.getByTestId('badge')).toHaveClass(height);
    });

    it('takes the size it names over the one its message hands down', () => {
      render(
        <UserMessageContext value={{ alignment: 'center', density: 'lg', isTinted: true }}>
          <UserMessageIcon data-testid='badge' density='sm' status='warning' />
        </UserMessageContext>,
      );
      const badge = screen.getByTestId('badge');
      expect(badge).toHaveClass('h-5');
      expect(badge).not.toHaveClass('h-9');
    });
  });

  it('draws rendered output as it is given', () => {
    render(<UserMessageIcon icon={<svg data-testid='glyph' />} />);
    expect(screen.getByTestId('glyph')).toBeInTheDocument();
  });

  it.each<[string, UserMessageIconProps]>([
    ['neither an icon nor a status', {}],
    ['a null icon beside a status', { icon: null, status: 'error' }],
    ['a blank icon', { icon: ' ' }],
    ['a null icon in a circle', { icon: null, isCircled: true, status: 'error' }],
  ])('renders nothing given %s', (_label, props) => {
    render(<TestUserMessageIcon {...props} />);
    expect(screen.getByTestId('host')).toBeEmptyDOMElement();
  });

  it('is hidden from assistive technology unless the caller says otherwise', () => {
    render(
      <>
        <UserMessageIcon data-testid='decorative' status='info' />
        <UserMessageIcon aria-hidden={false} aria-label='Error' role='img' status='error' />
      </>,
    );
    expect(screen.getByTestId('decorative')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('img', { name: 'Error' })).toBeInTheDocument();
  });

  it('merges the caller class onto its root and forwards the rest of its props', () => {
    render(<UserMessageIcon className='ms-1' data-testid='badge' id='glyph' status='info' />);
    const badge = screen.getByTestId('badge');
    expect(badge).toHaveClass('ms-1', 'h-7');
    expect(badge).toHaveAttribute('id', 'glyph');
  });
});
