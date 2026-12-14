import type { FC, ReactNode } from 'react';

import { render, screen } from '@testing-library/react';
import { Bookmark } from 'lucide-react';
import { describe, expect, it } from 'vitest';

import { ButtonLoadingContext } from '../../../../src/components/buttons/legacy/button-loading-context';
import { ButtonIcon } from '../../../../src/components/buttons/legacy/ButtonIcon';

const TestLoadingButton: FC<{ readonly children: ReactNode }> = ({ children }) => (
  /* eslint-disable-next-line @eslint-react/no-context-provider, no-restricted-syntax --
     `packages/auth` pins React 18 and reaches this module through `example-components/components/buttons`;
     rendering a context directly is React 19 only. */
  <ButtonLoadingContext.Provider value>{children}</ButtonLoadingContext.Provider>
);

describe('ButtonIcon', () => {
  it('marks the icon it renders from a component, so the button can see one is there', () => {
    const { container } = render(<ButtonIcon icon={Bookmark} />);
    expect(container.innerHTML).toContain('data-slot="button-icon"');
  });

  it('marks the icon it is given as children without wrapping it in a node of its own', () => {
    render(
      <ButtonIcon>
        <span data-testid='mark'>mark</span>
      </ButtonIcon>,
    );
    expect(screen.getByTestId('mark')).toHaveAttribute('data-slot', 'button-icon');
  });

  it('passes an icon that is not an element through unmarked, since nothing of it can swap', () => {
    const { container } = render(<ButtonIcon icon='star' />);
    expect(screen.getByText('star')).toBeInTheDocument();
    expect(container.innerHTML).not.toContain('data-slot="button-icon"');
  });

  it('shows the spinner in the icon place while the button around it reports work', () => {
    const { container } = render(
      <TestLoadingButton>
        <ButtonIcon icon={Bookmark} />
      </TestLoadingButton>,
    );
    expect(container.innerHTML).toContain('animate-spin');
    expect(container.innerHTML).not.toContain('lucide-bookmark');
  });
});
