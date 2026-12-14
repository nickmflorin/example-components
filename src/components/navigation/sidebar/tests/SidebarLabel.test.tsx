import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Sidebar } from '../Sidebar';
import { SidebarLabel } from '../SidebarLabel';
import { SidebarItemForms } from '../types';

describe('SidebarLabel', () => {
  it('renders the label visibly when the form renders labels', () => {
    render(
      <Sidebar aria-label='Primary' width={240}>
        <SidebarLabel>Workspace</SidebarLabel>
      </Sidebar>,
    );
    expect(screen.getByText('Workspace')).toHaveAttribute('data-slot', 'sidebar-label');
    expect(screen.getByText('Workspace')).not.toHaveClass('sr-only');
  });

  it('goes screen-reader-only when the form excludes the label part', () => {
    render(
      <Sidebar aria-label='Primary' form={SidebarItemForms.Slim} width={240}>
        <SidebarLabel>Workspace</SidebarLabel>
      </Sidebar>,
    );
    expect(screen.getByText('Workspace')).toHaveClass('sr-only');
  });

  it('merges the caller class onto the label', () => {
    render(
      <Sidebar aria-label='Primary' width={240}>
        <SidebarLabel className='mb-4'>Workspace</SidebarLabel>
      </Sidebar>,
    );
    expect(screen.getByText('Workspace')).toHaveClass('mb-4', 'px-4');
  });
});
