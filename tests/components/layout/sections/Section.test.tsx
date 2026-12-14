import type { ComponentProps, FC, ReactElement } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PageContent } from '../../../../src/components/layout/pages/PageContent';
import { SectionScrollbarClearanceClasses } from '../../../../src/components/layout/pages/style';
import { SectionGapVariableClasses } from '../../../../src/components/layout/sections/constants';
import { Panel } from '../../../../src/components/layout/sections/Panel';
import { markPanel } from '../../../../src/components/layout/sections/panel-marker';
import { Section } from '../../../../src/components/layout/sections/Section';
import { SectionGap } from '../../../../src/components/layout/sections/types';

const MarkedPanel: FC<ComponentProps<'div'>> = props => <div {...props} className='marked-panel' />;

markPanel(MarkedPanel);

const UnmarkedBlock: FC<ComponentProps<'div'>> = props => (
  <div {...props} className='unmarked-block' />
);

const GrowToken = /\bgrow\b/g;

const HeaderThenAnyElement = /^<h2>Header<\/h2><div/;

const PaddingClass = /(^|:)p[a-z]?-/;

describe('Section', () => {
  it('renders the header first and the children after it, inside a Panel', () => {
    render(
      <Section data-testid='section' header={<h2 data-testid='header'>Header</h2>}>
        <p data-testid='child'>Body</p>
      </Section>,
    );
    const panel = screen.getByTestId('section-panel');
    expect(screen.getByTestId('section')).toContainElement(screen.getByTestId('header'));
    expect(panel).toHaveClass('grow');
    expect(panel).toContainElement(screen.getByTestId('child'));
    expect(screen.getByTestId('header').compareDocumentPosition(panel)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it('renders only the Panel when it has no header', () => {
    render(
      <Section data-testid='section'>
        <p data-testid='child'>Body</p>
      </Section>,
    );
    const panel = screen.getByTestId('section-panel');
    expect(screen.getByTestId('section')).toContainElement(panel);
    expect(panel).toHaveClass('grow');
    expect(panel).toContainElement(screen.getByTestId('child'));
    expect(screen.getByTestId('section').innerHTML).toBe(panel.outerHTML);
  });

  it.each<[string, ReactElement, string]>([
    ['the Panel it wraps its children in', <p key='body'>Body</p>, 'section-panel'],
    [
      'a Panel child',
      <Panel data-testid='panel' key='body'>
        <p>Body</p>
      </Panel>,
      'panel',
    ],
    [
      'a marked child',
      <MarkedPanel data-testid='marked' key='body'>
        <p>Body</p>
      </MarkedPanel>,
      'marked',
    ],
  ])('renders the footer after and outside %s', (_label, children, bodyTestId) => {
    render(
      <Section data-testid='section' footer={<div data-testid='footer'>Footer</div>}>
        {children}
      </Section>,
    );
    const body = screen.getByTestId(bodyTestId);
    const footer = screen.getByTestId('footer');
    expect(screen.getByTestId('section')).toContainElement(footer);
    expect(body).not.toContainElement(footer);
    expect(body.compareDocumentPosition(footer)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it.each<[string, typeof Panel]>([
    ['a Panel', Panel],
    ['a PageContent', PageContent],
  ])('does not wrap %s child in a second Panel', (_label, Child) => {
    render(
      <Section data-testid='section' header={<h2>Header</h2>}>
        <Child data-testid='panel'>
          <p data-testid='child'>Body</p>
        </Child>
      </Section>,
    );
    const section = screen.getByTestId('section');
    expect(section).toContainElement(screen.getByTestId('panel'));
    expect(screen.getByTestId('panel')).toContainElement(screen.getByTestId('child'));
    expect(section.innerHTML).toMatch(HeaderThenAnyElement);
    expect(Array.from(section.innerHTML.matchAll(GrowToken))).toHaveLength(1);
  });

  it('does not wrap a child whose component is marked as a panel', () => {
    render(
      <Section data-testid='section' header={<h2>Header</h2>}>
        <MarkedPanel data-testid='marked'>
          <p data-testid='child'>Body</p>
        </MarkedPanel>
      </Section>,
    );
    const section = screen.getByTestId('section');
    expect(section).toContainElement(screen.getByTestId('marked'));
    expect(section.innerHTML).toMatch(HeaderThenAnyElement);
    expect(screen.queryByTestId('section-panel')).not.toBeInTheDocument();
  });

  it('wraps a child whose component is not marked as a panel', () => {
    render(
      <Section data-testid='section'>
        <UnmarkedBlock data-testid='unmarked'>
          <p>Body</p>
        </UnmarkedBlock>
      </Section>,
    );
    expect(screen.getByTestId('section-panel')).toHaveClass('grow');
    expect(screen.getByTestId('section-panel')).toContainElement(screen.getByTestId('unmarked'));
  });

  it.each<[string, `${SectionGap}`]>([
    ['Default', SectionGap.Default],
    ['Intermediate', SectionGap.Intermediate],
    ['Loose', SectionGap.Loose],
  ])('sets the %s gap through the section gap variable', (_label, gap) => {
    render(
      <Section data-testid='section' gap={gap}>
        <p>Body</p>
      </Section>,
    );
    expect(screen.getByTestId('section')).toHaveClass(
      SectionGapVariableClasses[gap],
      'gap-(--section-gap)',
    );
  });

  it('defaults its gap to the Default gap', () => {
    render(
      <Section data-testid='section'>
        <p>Body</p>
      </Section>,
    );
    const section = screen.getByTestId('section');
    expect(section).toHaveClass(SectionGapVariableClasses.default);
    expect(section).not.toHaveClass(SectionGapVariableClasses.intermediate);
    expect(section).not.toHaveClass(SectionGapVariableClasses.loose);
  });

  it('sets no padding of its own', () => {
    render(
      <Section data-testid='section' header={<h2>Header</h2>}>
        <p>Body</p>
      </Section>,
    );
    const classes = screen.getByTestId('section').className.split(' ');
    expect(
      classes.filter(
        entry => entry !== SectionScrollbarClearanceClasses && PaddingClass.test(entry),
      ),
    ).toStrictEqual([]);
  });

  it('grows to take the remaining height of a flex-column parent', () => {
    render(
      <Section data-testid='section'>
        <p>Body</p>
      </Section>,
    );
    expect(screen.getByTestId('section')).toHaveClass('grow');
  });

  it('keeps a caller class beside its own', () => {
    render(
      <Section className='rounded-lg' data-testid='section'>
        <p>Body</p>
      </Section>,
    );
    expect(screen.getByTestId('section')).toHaveClass('flex', 'flex-col', 'rounded-lg');
  });

  it('scrolls the Panel it wraps its children in by default', () => {
    render(
      <Section data-testid='section'>
        <p data-testid='child'>Body</p>
      </Section>,
    );
    const panel = screen.getByTestId('section-panel');
    expect(panel).toHaveClass('overflow-y-auto');
    expect(panel).toContainElement(screen.getByTestId('child'));
  });

  it('forwards isScrollable to the Panel it wraps its children in', () => {
    render(
      <Section data-testid='section' isScrollable={false}>
        <p data-testid='child'>Body</p>
      </Section>,
    );
    const panel = screen.getByTestId('section-panel');
    expect(panel).toHaveClass('overflow-x-clip');
    expect(panel).not.toHaveClass('overflow-y-auto');
    expect(panel).toContainElement(screen.getByTestId('child'));
  });

  it('ignores isScrollable when the child is already a Panel, leaving the Panel its own', () => {
    render(
      <Section data-testid='section' isScrollable={false}>
        <Panel data-testid='panel'>
          <p>Body</p>
        </Panel>
      </Section>,
    );
    const panel = screen.getByTestId('panel');
    expect(panel).toHaveClass('overflow-y-auto');
    expect(panel).not.toHaveClass('overflow-x-clip');
  });
});
