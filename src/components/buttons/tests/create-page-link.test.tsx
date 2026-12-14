import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { configurePages } from '../../../site/pages/configure-pages';
import { createPathRegex } from '../../../site/pages/patterns';
import { createPageLink } from '../create-page-link';

const Pages = configurePages([
  {
    id: 'history',
    matcher: createPathRegex('/history'),
    navigation: null,
    path: '/history',
  },
  {
    id: 'transcript',
    matcher: createPathRegex('/history/:conversationId'),
    navigation: null,
    path: '/history/:conversationId',
  },
  {
    id: 'article',
    matcher: createPathRegex('/library/:shelf/:articleId'),
    navigation: null,
    path: '/library/:shelf/:articleId',
  },
] as const);

const PageLink = createPageLink(Pages);

describe('createPageLink', () => {
  it('resolves a page declaring no parameters to its own path', () => {
    render(<PageLink page='history'>Saved and history</PageLink>);
    expect(screen.getByRole('link', { name: 'Saved and history' })).toHaveAttribute(
      'href',
      '/history',
    );
  });

  it('renders a childless page link as an anchor named by its aria-label', () => {
    render(<PageLink aria-label='Back to history' page='history' />);
    expect(screen.getByRole('link', { name: 'Back to history' })).toHaveAttribute(
      'href',
      '/history',
    );
  });

  it('renders a childless page link as an anchor named by its aria-labelledby', () => {
    render(
      <>
        <span id='history-name'>Back to history</span>
        <PageLink aria-labelledby='history-name' page='history' />
      </>,
    );
    expect(screen.getByRole('link', { name: 'Back to history' })).toHaveAttribute(
      'href',
      '/history',
    );
  });

  it('keeps a page link with children named by them while it carries parameters', () => {
    render(
      <PageLink page='transcript' params={{ conversationId: '7' }}>
        Ada
      </PageLink>,
    );
    expect(screen.getByRole('link', { name: 'Ada' })).toHaveAttribute('href', '/history/7');
  });

  it('substitutes the one parameter a page declares', () => {
    render(
      <PageLink page='transcript' params={{ conversationId: '42' }}>
        Ada
      </PageLink>,
    );
    expect(screen.getByRole('link', { name: 'Ada' })).toHaveAttribute('href', '/history/42');
  });

  it('substitutes every parameter a page declares', () => {
    render(
      <PageLink page='article' params={{ articleId: '7', shelf: 'reading' }}>
        The Pragmatic Programmer
      </PageLink>,
    );
    expect(screen.getByRole('link', { name: 'The Pragmatic Programmer' })).toHaveAttribute(
      'href',
      '/library/reading/7',
    );
  });

  it('carries a caller class alongside the treatment the link applies', () => {
    render(
      <PageLink className='text-muted-foreground' page='history'>
        Saved and history
      </PageLink>,
    );
    const link = screen.getByRole('link', { name: 'Saved and history' });
    expect(link).toHaveClass('text-muted-foreground');
    expect(link).toHaveClass('focus-visible:ring-2');
  });

  it('funnels the props it does not consume onto the link', () => {
    render(
      <PageLink data-testid='history-link' page='history' rel='nofollow'>
        Saved and history
      </PageLink>,
    );
    expect(screen.getByTestId('history-link')).toHaveAttribute('rel', 'nofollow');
  });
});
