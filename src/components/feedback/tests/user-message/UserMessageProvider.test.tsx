import type { FC } from 'react';
import { use } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { UserMessageContext } from '../../user-message/context';
import { UserMessageProvider } from '../../user-message/UserMessageProvider';

const TestContextProbe: FC = () => {
  const { alignment, density, isTinted, status } = use(UserMessageContext);
  return (
    <output
      data-alignment={alignment}
      data-density={density}
      data-is-tinted={String(isTinted)}
      data-status={status ?? 'none'}
      data-testid='probe'
    />
  );
};

describe('UserMessageProvider', () => {
  it('hands down a centred, responsive, tinted appearance with no status by default', () => {
    render(
      <UserMessageProvider>
        <TestContextProbe />
      </UserMessageProvider>,
    );
    const probe = screen.getByTestId('probe');
    expect(probe).toHaveAttribute('data-alignment', 'center');
    expect(probe).toHaveAttribute('data-density', 'responsive');
    expect(probe).toHaveAttribute('data-is-tinted', 'true');
    expect(probe).toHaveAttribute('data-status', 'none');
  });

  it('hands down the appearance it is given, with no tint under the neutral tone', () => {
    render(
      <UserMessageProvider alignment='left' density='sm' status='error' tone='neutral'>
        <TestContextProbe />
      </UserMessageProvider>,
    );
    const probe = screen.getByTestId('probe');
    expect(probe).toHaveAttribute('data-alignment', 'left');
    expect(probe).toHaveAttribute('data-density', 'sm');
    expect(probe).toHaveAttribute('data-is-tinted', 'false');
    expect(probe).toHaveAttribute('data-status', 'error');
  });
});
