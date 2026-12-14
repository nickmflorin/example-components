import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PageGutters } from '../../../../src/components/layout/pages/gutter';
import { Page } from '../../../../src/components/layout/pages/Page';
import { SectionGapVariableClasses } from '../../../../src/components/layout/sections/constants';
import { SectionGap } from '../../../../src/components/layout/sections/types';

describe('Page', () => {
  it('marks its root as a page', () => {
    render(
      <Page data-testid='page'>
        <p>Body</p>
      </Page>,
    );
    expect(screen.getByTestId('page')).toHaveAttribute('data-page', 'true');
  });

  it('holds the block-start, block-end and inline gutters on its root', () => {
    render(
      <Page data-testid='page'>
        <p>Body</p>
      </Page>,
    );
    expect(screen.getByTestId('page')).toHaveClass(
      PageGutters['block-start'],
      PageGutters['block-end'],
      PageGutters.inline,
    );
  });

  it('renders its children as given, unwrapped, without a header', () => {
    render(
      <Page data-testid='page'>
        <p data-testid='child'>Body</p>
      </Page>,
    );
    expect(screen.getByTestId('page').innerHTML).toBe('<p data-testid="child">Body</p>');
  });

  it('renders the header first and the children after it, inside a Panel, with a header', () => {
    render(
      <Page data-testid='page' header={<h1>Title</h1>}>
        <p data-testid='child'>Body</p>
      </Page>,
    );
    const panel = screen.getByTestId('section-panel');
    expect(screen.getByTestId('page')).toContainElement(panel);
    expect(panel).toHaveClass('grow');
    expect(panel).toContainElement(screen.getByTestId('child'));
    expect(screen.getByRole('heading', { name: 'Title' }).compareDocumentPosition(panel)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it('keeps the page marker, the gutters and a caller class on its root with a header', () => {
    render(
      <Page className='rounded-lg' data-testid='page' header={<h1>Title</h1>}>
        <p>Body</p>
      </Page>,
    );
    const page = screen.getByTestId('page');
    expect(page).toHaveAttribute('data-page', 'true');
    expect(page).toHaveClass(PageGutters['block-end'], PageGutters.inline, 'rounded-lg');
  });

  describe.each<[string, boolean]>([
    ['without a header', false],
    ['with a header', true],
  ])('its gap %s', (_label, hasHeader) => {
    it('keeps the responsive gap when none is passed', () => {
      render(
        <Page data-testid='page' header={hasHeader ? <h1>Title</h1> : undefined}>
          <p>Body</p>
        </Page>,
      );
      const page = screen.getByTestId('page');
      expect(page).toHaveClass('gap-3', 'sm:gap-4');
      expect(page).not.toHaveClass(SectionGapVariableClasses.default, 'gap-(--section-gap)');
    });

    it.each<[string, `${SectionGap}`]>([
      ['Default', SectionGap.Default],
      ['Intermediate', SectionGap.Intermediate],
      ['Loose', SectionGap.Loose],
    ])('applies the %s gap class in place of the responsive gap', (_gapLabel, gap) => {
      render(
        <Page data-testid='page' gap={gap} header={hasHeader ? <h1>Title</h1> : undefined}>
          <p>Body</p>
        </Page>,
      );
      const page = screen.getByTestId('page');
      expect(page).toHaveClass(SectionGapVariableClasses[gap], 'gap-(--section-gap)');
      expect(page).not.toHaveClass('sm:gap-3');
    });
  });
});
