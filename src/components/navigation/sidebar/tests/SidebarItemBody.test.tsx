import type { FC } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { SidebarItemForm } from '../types';

import { SidebarItemBody } from '../items/SidebarItemBody';
import { SidebarItemDescription } from '../items/SidebarItemDescription';
import { SidebarItemLabel } from '../items/SidebarItemLabel';
import { Sidebar } from '../Sidebar';
import { SidebarItemForms, SidebarItemOrientation, SidebarItemPart } from '../types';

const Glyph: FC = () => <svg aria-label='Glyph' />;

const IconAndLabelForm: SidebarItemForm = {
  orientation: SidebarItemOrientation.Horizontal,
  parts: [SidebarItemPart.Icon, SidebarItemPart.Label],
};

const LabelOnlyForm: SidebarItemForm = {
  orientation: SidebarItemOrientation.Horizontal,
  parts: [SidebarItemPart.Label],
};

describe('SidebarItemBody', () => {
  it('renders the icon when the form includes the icon part', () => {
    render(
      <Sidebar form={SidebarItemForms.Expanded} width={240}>
        <SidebarItemBody icon={Glyph} label='Library' />
      </Sidebar>,
    );
    expect(screen.getByLabelText('Glyph')).toBeInTheDocument();
  });

  it('renders no icon under a form that excludes the icon part', () => {
    render(
      <Sidebar form={LabelOnlyForm} width={240}>
        <SidebarItemBody icon={Glyph} label='Library' />
      </Sidebar>,
    );
    expect(screen.queryByLabelText('Glyph')).toBeNull();
  });

  it('fills the icon box when the form excludes the label', () => {
    render(
      <Sidebar form={SidebarItemForms.Slim} width={240}>
        <SidebarItemBody icon={Glyph} label='Library' />
      </Sidebar>,
    );
    expect(
      screen.getByLabelText('Glyph', { selector: '.size-full.rounded-lg > svg' }),
    ).toBeInTheDocument();
  });

  it('keeps the icon box at its fixed size when the form includes the label', () => {
    render(
      <Sidebar form={SidebarItemForms.Expanded} width={240}>
        <SidebarItemBody icon={Glyph} label='Library' />
      </Sidebar>,
    );
    expect(screen.getByLabelText('Glyph', { selector: '.size-9 > svg' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Glyph', { selector: '.size-full > svg' })).toBeNull();
  });

  it('hides the text column from sight when the form excludes the label', () => {
    render(
      <Sidebar form={SidebarItemForms.Slim} width={240}>
        <SidebarItemBody icon={Glyph} label='Library' />
      </Sidebar>,
    );
    expect(screen.getByText('Library', { selector: '.sr-only *' })).toBeInTheDocument();
  });

  it('shows the text column when the form includes the label', () => {
    render(
      <Sidebar form={SidebarItemForms.Expanded} width={240}>
        <SidebarItemBody icon={Glyph} label='Library' />
      </Sidebar>,
    );
    expect(screen.getByText('Library')).toBeInTheDocument();
    expect(screen.queryByText('Library', { selector: '.sr-only *' })).toBeNull();
  });

  it.each<[string, SidebarItemForm]>([
    ['a form that includes the description part', SidebarItemForms.Expanded],
    ['the icon-only form', SidebarItemForms.Slim],
  ])('renders the description under %s', (_label, form) => {
    render(
      <Sidebar form={form} width={240}>
        <SidebarItemBody description='Recently added' icon={Glyph} label='Library' />
      </Sidebar>,
    );
    expect(screen.getByText('Recently added')).toBeInTheDocument();
  });

  it('renders no description under a form that excludes the description part', () => {
    render(
      <Sidebar form={IconAndLabelForm} width={240}>
        <SidebarItemBody description='Recently added' icon={Glyph} label='Library' />
      </Sidebar>,
    );
    expect(screen.queryByText('Recently added')).toBeNull();
  });

  it('wraps a plain string label in the label part', () => {
    render(
      <Sidebar form={SidebarItemForms.Expanded} width={240}>
        <SidebarItemBody icon={Glyph} label='Library' />
      </Sidebar>,
    );
    expect(screen.getByText('Library')).toHaveClass('truncate', 'text-sm', 'font-semibold');
  });

  it('leaves a label that is already the part alone rather than nesting a second one', () => {
    render(
      <Sidebar form={SidebarItemForms.Expanded} width={240}>
        <SidebarItemBody icon={Glyph} label={<SidebarItemLabel>Library</SidebarItemLabel>} />
      </Sidebar>,
    );
    expect(screen.queryAllByText(/.*/, { selector: 'span.font-semibold' })).toHaveLength(1);
  });

  it('wraps a plain string description in the description part', () => {
    render(
      <Sidebar form={SidebarItemForms.Expanded} width={240}>
        <SidebarItemBody description='Recently added' icon={Glyph} label='Library' />
      </Sidebar>,
    );
    expect(screen.getByText('Recently added')).toHaveClass('text-xs', 'font-medium');
  });

  it('leaves a description that is already the part alone rather than nesting a second one', () => {
    render(
      <Sidebar form={SidebarItemForms.Expanded} width={240}>
        <SidebarItemBody
          description={<SidebarItemDescription>Recently added</SidebarItemDescription>}
          icon={Glyph}
          label='Library'
        />
      </Sidebar>,
    );
    expect(screen.queryAllByText(/.*/, { selector: 'span.text-xs' })).toHaveLength(1);
  });
});
