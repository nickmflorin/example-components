import type { FC, ReactElement } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Card } from '../../../../src/components/cards/Card';
import {
  PageBlockEndGutterBleedClasses,
  PageGutters,
} from '../../../../src/components/layout/pages/gutter';
import { Page } from '../../../../src/components/layout/pages/Page';
import { Panel } from '../../../../src/components/layout/sections/Panel';
import { markPanel } from '../../../../src/components/layout/sections/panel-marker';
import { Section } from '../../../../src/components/layout/sections/Section';

const MarkedList: FC = () => (
  <Panel data-testid='marked-list'>
    <p>Body</p>
  </Panel>
);

markPanel(MarkedList);

const BlockEndGutter = PageGutters['block-end'];

describe('the block-end gutter a Page hands to its Panel', () => {
  it('is taken by nothing in a scrollable Page, which keeps it', () => {
    render(
      <Page data-testid='page' isScrollable>
        <Panel data-testid='panel'>
          <p>Body</p>
        </Panel>
      </Page>,
    );
    const panel = screen.getByTestId('panel');
    expect(screen.getByTestId('page')).toHaveClass(BlockEndGutter);
    expect(panel).not.toHaveClass(BlockEndGutter);
    expect(panel).not.toHaveClass(PageBlockEndGutterBleedClasses);
    expect(panel).not.toHaveAttribute('data-page-scroller');
  });

  it('is taken by a scrolling Panel in a Page that does not scroll', () => {
    render(
      <Page data-testid='page'>
        <Panel data-testid='panel'>
          <p>Body</p>
        </Panel>
      </Page>,
    );
    const panel = screen.getByTestId('panel');
    expect(panel).toHaveClass(PageBlockEndGutterBleedClasses, BlockEndGutter);
    expect(panel).toHaveAttribute('data-page-scroller', 'true');
  });

  it('is passed on by a Panel that does not scroll to a scrolling Panel nested in it', () => {
    render(
      <Page data-testid='page'>
        <Panel data-testid='outer' isScrollable={false}>
          <Panel data-testid='inner'>
            <p>Body</p>
          </Panel>
        </Panel>
      </Page>,
    );
    expect(screen.getByTestId('page')).toHaveClass(BlockEndGutter);
    expect(screen.getByTestId('outer')).not.toHaveClass(BlockEndGutter);
    expect(screen.getByTestId('outer')).not.toHaveAttribute('data-page-scroller');
    expect(screen.getByTestId('inner')).toHaveClass(PageBlockEndGutterBleedClasses, BlockEndGutter);
    expect(screen.getByTestId('inner')).toHaveAttribute('data-page-scroller', 'true');
  });

  it('is taken by no Panel when every Panel between the Page and it does not scroll', () => {
    render(
      <Page data-testid='page'>
        <Panel data-testid='outer' isScrollable={false}>
          <Panel data-testid='inner' isScrollable={false}>
            <p>Body</p>
          </Panel>
        </Panel>
      </Page>,
    );
    expect(screen.getByTestId('inner')).not.toHaveClass(BlockEndGutter);
    expect(screen.getByTestId('inner')).not.toHaveAttribute('data-page-scroller');
  });

  it('stays with the Page when it holds no Panel', () => {
    render(
      <Page data-testid='page'>
        <p data-testid='child'>Body</p>
      </Page>,
    );
    expect(screen.getByTestId('page')).toHaveClass(BlockEndGutter);
    expect(screen.getByTestId('page').innerHTML).not.toContain('data-page-scroller');
  });

  it('is taken once, by the first Panel, and never again by a scrolling Panel nested in it', () => {
    render(
      <Page data-testid='page'>
        <Panel data-testid='outer'>
          <Panel data-testid='inner'>
            <p>Body</p>
          </Panel>
        </Panel>
      </Page>,
    );
    expect(screen.getByTestId('outer')).toHaveClass(PageBlockEndGutterBleedClasses, BlockEndGutter);
    expect(screen.getByTestId('outer')).toHaveAttribute('data-page-scroller', 'true');
    expect(screen.getByTestId('inner')).not.toHaveClass(BlockEndGutter);
    expect(screen.getByTestId('inner')).not.toHaveClass(PageBlockEndGutterBleedClasses);
    expect(screen.getByTestId('inner')).not.toHaveAttribute('data-page-scroller');
  });

  it('is taken by the Panel a Page with a header wraps its children in', () => {
    render(
      <Page data-testid='page' header={<h1>Title</h1>}>
        <p>Body</p>
      </Page>,
    );
    expect(screen.getByTestId('page').innerHTML).toContain('data-page-scroller="true"');
  });

  it.each<[string, ReactElement, string]>([
    ['the Panel a Section wraps its children in', <p key='body'>Body</p>, 'section-panel'],
    [
      'a Panel child of a Section',
      <Panel data-testid='panel' key='body'>
        <p>Body</p>
      </Panel>,
      'panel',
    ],
    ['the Panel a marked child of a Section renders', <MarkedList key='body' />, 'marked-list'],
  ])('is withheld by a footer from %s', (_label, children, bodyTestId) => {
    render(
      <Page data-testid='page'>
        <Section footer={<div>Footer</div>}>{children}</Section>
      </Page>,
    );
    const body = screen.getByTestId(bodyTestId);
    expect(screen.getByTestId('page')).toHaveClass(BlockEndGutter);
    expect(body).toHaveClass('overflow-y-auto');
    expect(body).not.toHaveClass(BlockEndGutter);
    expect(body).not.toHaveClass(PageBlockEndGutterBleedClasses);
    expect(body).not.toHaveAttribute('data-page-scroller');
  });

  it.each<[string, false | null | undefined]>([
    ['null', null],
    ['undefined', undefined],
    ['false', false],
  ])('is taken by the body of a Section whose footer is %s', (_label, footer) => {
    render(
      <Page>
        <Section footer={footer}>
          <p>Body</p>
        </Section>
      </Page>,
    );
    const body = screen.getByTestId('section-panel');
    expect(body).toHaveClass(PageBlockEndGutterBleedClasses, BlockEndGutter);
    expect(body).toHaveAttribute('data-page-scroller', 'true');
  });

  it('is released by a Section body, without remounting it, when a footer appears', () => {
    const { rerender } = render(
      <Page>
        <Section>
          <p data-testid='child'>Body</p>
        </Section>
      </Page>,
    );
    const body = screen.getByTestId('section-panel');
    const child = screen.getByTestId('child');
    expect(body).toHaveAttribute('data-page-scroller', 'true');
    rerender(
      <Page>
        <Section footer={<div>Footer</div>}>
          <p data-testid='child'>Body</p>
        </Section>
      </Page>,
    );
    expect(screen.getByTestId('section-panel')).toBe(body);
    expect(screen.getByTestId('child')).toBe(child);
    expect(body).not.toHaveAttribute('data-page-scroller');
  });

  it('is taken by no scrolling Panel inside a Card in a Page that does not scroll', () => {
    render(
      <Page data-testid='page'>
        <Card>
          <Panel data-testid='panel'>
            <p>Body</p>
          </Panel>
        </Card>
      </Page>,
    );
    const panel = screen.getByTestId('panel');
    expect(screen.getByTestId('page')).toHaveClass(BlockEndGutter);
    expect(panel).not.toHaveClass(BlockEndGutter);
    expect(panel).not.toHaveClass(PageBlockEndGutterBleedClasses);
    expect(panel).not.toHaveAttribute('data-page-scroller');
  });

  it('is taken by no Panel outside a Page', () => {
    render(
      <Panel data-testid='panel'>
        <p>Body</p>
      </Panel>,
    );
    expect(screen.getByTestId('panel')).not.toHaveClass(BlockEndGutter);
    expect(screen.getByTestId('panel')).not.toHaveClass(PageBlockEndGutterBleedClasses);
  });
});
