import { createRef } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Page } from '../pages/Page';
import { PageContent } from '../pages/PageContent';

const readContentClasses = (): readonly string[] =>
  screen.getByTestId('page-content').className.split(' ');

describe('PageContent', () => {
  it('scrolls vertically by default when rendered outside a Page', () => {
    render(
      <PageContent data-testid='page-content'>
        <p>Body copy</p>
      </PageContent>,
    );
    const classes = readContentClasses();
    expect(classes).toContain('overflow-y-auto');
    expect(classes).toContain('overflow-x-hidden');
  });

  it('clips the inline axis alone when declared non-scrollable outside a Page', () => {
    render(
      <PageContent data-testid='page-content' isScrollable={false}>
        <p>Body copy</p>
      </PageContent>,
    );
    const classes = readContentClasses();
    expect(classes).toContain('overflow-x-clip');
    expect(classes).not.toContain('overflow-y-auto');
    expect(classes).not.toContain('overflow-hidden');
  });

  it('honours its own isScrollable inside a Page that does not scroll', () => {
    render(
      <Page>
        <PageContent data-testid='page-content'>
          <p>Body copy</p>
        </PageContent>
      </Page>,
    );
    const classes = readContentClasses();
    expect(classes).toContain('overflow-y-auto');
    expect(classes).toContain('overflow-x-hidden');
  });

  it('forces its own scroll off inside a scrollable Page, even when passed true', () => {
    render(
      <Page isScrollable>
        <PageContent data-testid='page-content' isScrollable>
          <p>Body copy</p>
        </PageContent>
      </Page>,
    );
    const classes = readContentClasses();
    expect(classes).toContain('overflow-x-clip');
    expect(classes).not.toContain('overflow-y-auto');
  });

  it.each(['flex', 'flex-col'])('carries %s, so a page stacks its sections in a column', klass => {
    render(
      <PageContent data-testid='page-content'>
        <p>Body copy</p>
      </PageContent>,
    );
    expect(readContentClasses()).toContain(klass);
  });

  it('carries no gutter of its own outside a Page', () => {
    render(
      <PageContent data-testid='page-content'>
        <p>Body copy</p>
      </PageContent>,
    );
    const classes = readContentClasses();
    expect(classes).not.toContain('pb-(--page-gutter-block,var(--page-gutter,1.5rem))');
    expect(classes).not.toContain('px-(--page-gutter-inline,var(--page-gutter,1.5rem))');
  });

  it('takes the page block-end gutter, and never the inline one, when it scrolls in a Page', () => {
    render(
      <Page>
        <PageContent data-testid='page-content'>
          <p>Body copy</p>
        </PageContent>
      </Page>,
    );
    const classes = readContentClasses();
    expect(classes).toContain('pb-(--page-gutter-block,var(--page-gutter,1.5rem))');
    expect(classes).not.toContain('px-(--page-gutter-inline,var(--page-gutter,1.5rem))');
  });

  it('leaves the block-end gutter to a scrollable Page', () => {
    render(
      <Page isScrollable>
        <PageContent data-testid='page-content'>
          <p>Body copy</p>
        </PageContent>
      </Page>,
    );
    expect(readContentClasses()).not.toContain(
      'pb-(--page-gutter-block,var(--page-gutter,1.5rem))',
    );
  });

  it('lets a caller take over the formatting context it establishes', () => {
    render(
      <PageContent className='grid' data-testid='page-content'>
        <p>Body copy</p>
      </PageContent>,
    );
    const classes = readContentClasses();
    expect(classes).toContain('grid');
    expect(classes).not.toContain('flex');
  });

  it('keeps its overflow ahead of a caller class, and still takes other caller classes', () => {
    render(
      <PageContent className='overflow-y-hidden rounded-lg' data-testid='page-content'>
        <p>Body copy</p>
      </PageContent>,
    );
    const classes = readContentClasses();
    expect(classes).toContain('overflow-y-auto');
    expect(classes).not.toContain('overflow-y-hidden');
    expect(classes).toContain('rounded-lg');
  });

  it('forwards the full prop surface of the div it wraps, the ref included', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <PageContent data-role='content' data-testid='content' id='items-content' ref={ref}>
        <p>Body copy</p>
      </PageContent>,
    );
    const content = screen.getByTestId('content');
    expect(content.id).toBe('items-content');
    expect(content.dataset.role).toBe('content');
    expect(ref.current).toBe(content);
  });
});
