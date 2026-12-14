import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { UserMessageDensity } from '../../user-message/types';

import { UserMessageContext } from '../../user-message/context';
import { UserMessageDescription } from '../../user-message/UserMessageDescription';

const Description = 'Try again, or reach out if it keeps happening.';

describe('UserMessageDescription', () => {
  it('renders its children as muted body text', () => {
    render(<UserMessageDescription>{Description}</UserMessageDescription>);
    const paragraph = screen.getByRole('paragraph');
    expect(paragraph).toHaveTextContent(Description);
    expect(paragraph).toHaveClass('text-muted-foreground');
  });

  it.each<[UserMessageDensity, string, string]>([
    ['sm', 'text-xs', 'leading-normal'],
    ['md', 'text-sm', 'leading-normal'],
    ['lg', 'text-[15px]', 'leading-relaxed'],
  ])('sets its type for a %s message', (density, size, leading) => {
    render(
      <UserMessageContext value={{ alignment: 'center', density, isTinted: true }}>
        <UserMessageDescription>{Description}</UserMessageDescription>
      </UserMessageContext>,
    );
    expect(screen.getByRole('paragraph')).toHaveClass(size, leading);
  });

  it('takes the layout it names over the one its message hands down', () => {
    render(
      <UserMessageContext value={{ alignment: 'center', density: 'lg', isTinted: true }}>
        <UserMessageDescription alignment='left' density='sm'>
          {Description}
        </UserMessageDescription>
      </UserMessageContext>,
    );
    const paragraph = screen.getByRole('paragraph');
    expect(paragraph).toHaveClass('text-xs', 'text-left');
    expect(paragraph).not.toHaveClass('text-base');
    expect(paragraph).not.toHaveClass('text-center');
  });

  it('merges the caller class onto its root and forwards the rest of its props', () => {
    render(
      <UserMessageDescription className='text-base' id='session-error-description'>
        {Description}
      </UserMessageDescription>,
    );
    const paragraph = screen.getByRole('paragraph');
    expect(paragraph).toHaveClass('text-base', 'text-muted-foreground');
    expect(paragraph).not.toHaveClass('text-sm');
    expect(paragraph).toHaveAttribute('id', 'session-error-description');
  });
});
