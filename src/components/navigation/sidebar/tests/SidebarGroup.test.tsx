import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Sidebar } from '../Sidebar';
import { SidebarGroup } from '../SidebarGroup';

describe('SidebarGroup', () => {
  it('renders its label through SidebarLabel, above its children', () => {
    render(
      <Sidebar aria-label='Primary' width={240}>
        <SidebarGroup data-testid='group' label='Workspace'>
          <button type='button'>Open</button>
        </SidebarGroup>
      </Sidebar>,
    );
    const label = screen.getByText('Workspace');
    expect(label).toHaveAttribute('data-slot', 'sidebar-label');
    expect(label).toHaveClass('mb-1');
    expect(screen.getByTestId('group')).toContainElement(label);
    expect(screen.getByTestId('group').textContent).toBe('WorkspaceOpen');
  });

  it('renders no label element when the group names none', () => {
    render(
      <SidebarGroup data-testid='group'>
        <button type='button'>Open</button>
      </SidebarGroup>,
    );
    expect(screen.queryAllByText(/.*/, { selector: '[data-slot="sidebar-label"]' })).toHaveLength(
      0,
    );
    expect(screen.getByRole('button', { name: 'Open' })).toBeInTheDocument();
  });

  it('merges the caller class onto the group', () => {
    render(<SidebarGroup className='gap-2' data-testid='group' />);
    expect(screen.getByTestId('group')).toHaveClass('gap-2', 'flex');
    expect(screen.getByTestId('group')).toHaveAttribute('data-slot', 'sidebar-group');
  });
});
