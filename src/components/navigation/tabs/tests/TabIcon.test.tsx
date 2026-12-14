import { render, screen } from '@testing-library/react';
import { Bookmark } from 'lucide-react';
import { describe, expect, it } from 'vitest';

import type { TabIconSource } from '../types';

import { GithubLogo } from '../../../icons/GithubLogo';
import { TabIcon } from '../TabIcon';

describe('TabIcon', () => {
  it('renders the same icon whether it arrives as a component or as an element', () => {
    const { unmount } = render(<TabIcon data-testid='slot' icon={Bookmark} />);
    const { innerHTML } = screen.getByTestId('slot');
    unmount();

    render(<TabIcon data-testid='slot' icon={<Bookmark />} />);
    expect(screen.getByTestId('slot').innerHTML).toBe(innerHTML);
  });

  it("renders a plain function component, which is what this library's own marks are", () => {
    render(<TabIcon data-testid='slot' icon={GithubLogo} />);
    expect(screen.getByTestId('slot').innerHTML).toContain('<svg');
  });

  it.each<[string, TabIconSource]>([
    ['a string', 'star'],
    ['a number', 12],
    ['nothing at all', null],
    ['a list of nodes', [<Bookmark key='one' />, <Bookmark key='two' />]],
  ])('renders %s as the output it already is', (_case, icon) => {
    render(<TabIcon data-testid='slot' icon={icon} />);
    expect(screen.getByTestId('slot')).toBeInTheDocument();
  });

  it('merges the caller class onto the slot', () => {
    render(<TabIcon className='ml-1' data-testid='slot' icon={<Bookmark />} />);
    expect(screen.getByTestId('slot')).toHaveClass('ml-1', 'inline-flex');
  });
});
