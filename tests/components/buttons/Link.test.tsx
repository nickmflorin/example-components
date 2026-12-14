import type { ComponentProps, ComponentType, FC, ReactNode } from 'react';
import { Fragment } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { ConsumerLinkProps, LinkPrefetch } from '../../../src/components/buttons/types/links';

import { Button } from '../../../src/components/buttons/legacy/Button';
import { Link } from '../../../src/components/buttons/Link';
import { ConsumerLinkProvider } from '../../../src/components/buttons/providers/ConsumerLinkProvider';
import { TooltipProvider } from '../../../src/components/floating';
import { Sidebar, SidebarItem } from '../../../src/components/navigation/sidebar';
import { destinationHref } from '../../../src/lib/navigation/href';

const BaseRingColorClass = 'focus-visible:ring-ring/50';

const Glyph: FC<ComponentProps<'svg'>> = props => <svg {...props} />;

const ConsumerLinkStub: FC<ConsumerLinkProps> = ({
  children,
  isLocalized,
  prefetch,
  shouldPreserveScroll,
  to,
  ...props
}) => (
  <a
    {...props}
    data-consumer
    data-localized={isLocalized}
    data-prefetch={prefetch ?? 'unset'}
    data-scroll-preserved={shouldPreserveScroll}
    href={destinationHref(to)}
  >
    {children}
  </a>
);

interface TestConsumerLinkProps {
  readonly children: ReactNode;
}

const TestConsumerLink: FC<TestConsumerLinkProps> = ({ children }) => (
  <ConsumerLinkProvider component={ConsumerLinkStub}>{children}</ConsumerLinkProvider>
);

describe('Link', () => {
  it('renders a plain anchor where the application declared no implementation', () => {
    render(<Link to='/library'>Library</Link>);
    const link = screen.getByRole('link', { name: 'Library' });
    expect(link).toHaveAttribute('href', '/library');
    expect(link).not.toHaveAttribute('data-consumer');
  });

  it('renders a childless link as an anchor named by its aria-label', () => {
    render(<Link aria-label='Back to library' to='/library' />);
    expect(screen.getByRole('link', { name: 'Back to library' })).toHaveAttribute(
      'href',
      '/library',
    );
  });

  it('renders a childless link as an anchor named by its aria-labelledby', () => {
    render(
      <>
        <span id='library-name'>Back to library</span>
        <Link aria-labelledby='library-name' to='/library' />
      </>,
    );
    expect(screen.getByRole('link', { name: 'Back to library' })).toHaveAttribute(
      'href',
      '/library',
    );
  });

  it('names a link with children by its children when it has no label', () => {
    render(<Link to='/library'>Library</Link>);
    expect(screen.getByRole('link', { name: 'Library' })).toBeInTheDocument();
  });

  it('writes a destination given by its parts into the plain anchor href', () => {
    render(<Link to={{ pathname: '/library', search: 'tab=saved' }}>Library</Link>);
    expect(screen.getByRole('link', { name: 'Library' })).toHaveAttribute(
      'href',
      '/library?tab=saved',
    );
  });

  it('hands a destination given by its parts to the declared implementation', () => {
    render(
      <TestConsumerLink>
        <Link to={{ search: '?topic=leadership' }}>Leadership</Link>
      </TestConsumerLink>,
    );
    const link = screen.getByRole('link', { name: 'Leadership' });
    expect(link).toHaveAttribute('data-consumer');
    expect(link).toHaveAttribute('href', '?topic=leadership');
  });

  it.each<[string, boolean | undefined, string]>([
    ['by default', undefined, 'false'],
    ['when the caller asks for it', true, 'true'],
  ])(
    'carries whether to preserve the scroll position %s through to the implementation',
    (_label, shouldPreserveScroll, expected) => {
      render(
        <TestConsumerLink>
          <Link shouldPreserveScroll={shouldPreserveScroll} to='/library'>
            Library
          </Link>
        </TestConsumerLink>,
      );
      expect(screen.getByRole('link', { name: 'Library' })).toHaveAttribute(
        'data-scroll-preserved',
        expected,
      );
    },
  );

  it.each<[string, LinkPrefetch | undefined, string]>([
    ['by default', undefined, 'unset'],
    ['when the caller asks for it', 'intent', 'intent'],
  ])(
    'carries the preload behavior %s through to the implementation',
    (_label, prefetch, expected) => {
      render(
        <TestConsumerLink>
          <Link prefetch={prefetch} to='/library'>
            Library
          </Link>
        </TestConsumerLink>,
      );
      expect(screen.getByRole('link', { name: 'Library' })).toHaveAttribute(
        'data-prefetch',
        expected,
      );
    },
  );

  it.each<[string, ComponentType<TestConsumerLinkProps>, string]>([
    ['where the application declared no implementation', Fragment, '/library'],
    ['to an external destination', TestConsumerLink, 'https://example.com/docs'],
  ])('writes no preload attribute onto the plain anchor %s', (_label, Wrapper, to) => {
    render(
      <Wrapper>
        <Link prefetch='intent' to={to}>
          Docs
        </Link>
      </Wrapper>,
    );
    expect(screen.getByRole('link', { name: 'Docs' })).not.toHaveAttribute('prefetch');
  });

  it('renders an internal destination through the declared implementation', () => {
    render(
      <TestConsumerLink>
        <Link to='/library'>Library</Link>
      </TestConsumerLink>,
    );
    expect(screen.getByRole('link', { name: 'Library' })).toHaveAttribute('data-consumer');
  });

  it.each<[string, string]>([
    ['an absolute url', 'https://example.com/docs'],
    ['a protocol-relative url', '//cdn.example.com/docs'],
    ['a mail destination', 'mailto:hello@example.com'],
  ])('leaves %s to the browser rather than the implementation', (_label, to) => {
    render(
      <TestConsumerLink>
        <Link to={to}>Docs</Link>
      </TestConsumerLink>,
    );
    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link).toHaveAttribute('href', to);
    expect(link).not.toHaveAttribute('data-consumer');
  });

  it('opens an external destination in a new tab without handing the page its opener', () => {
    render(
      <Link shouldOpenInNewTab to='https://example.com/docs'>
        Docs
      </Link>,
    );
    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('carries the new tab behavior through to the declared implementation', () => {
    render(
      <TestConsumerLink>
        <Link shouldOpenInNewTab to='/library'>
          Library
        </Link>
      </TestConsumerLink>,
    );
    const link = screen.getByRole('link', { name: 'Library' });
    expect(link).toHaveAttribute('data-consumer');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it.each<[string, ComponentType<TestConsumerLinkProps>, string]>([
    ['an internal destination', TestConsumerLink, '/library'],
    ['an external destination', TestConsumerLink, 'https://example.com/docs'],
    ['a plain anchor', Fragment, '/library'],
  ])('sets neither rel nor target on %s by default', (_label, Wrapper, to) => {
    render(
      <Wrapper>
        <Link to={to}>Docs</Link>
      </Wrapper>,
    );
    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link).not.toHaveAttribute('target');
    expect(link).not.toHaveAttribute('rel');
  });

  it('asks the implementation to localize the destination by default', () => {
    render(
      <TestConsumerLink>
        <Link to='/library'>Library</Link>
      </TestConsumerLink>,
    );
    expect(screen.getByRole('link', { name: 'Library' })).toHaveAttribute('data-localized', 'true');
  });

  it('carries an opt-out of localization through to the implementation', () => {
    render(
      <TestConsumerLink>
        <Link isLocalized={false} to='/library'>
          Library
        </Link>
      </TestConsumerLink>,
    );
    expect(screen.getByRole('link', { name: 'Library' })).toHaveAttribute(
      'data-localized',
      'false',
    );
  });

  it('applies the brand focus ring alongside the classes it is given', () => {
    render(
      <Link className='text-muted-foreground' to='/library'>
        Library
      </Link>,
    );
    const link = screen.getByRole('link', { name: 'Library' });
    expect(link).toHaveClass('text-muted-foreground');
    expect(link).toHaveClass('focus-visible:ring-2');
    expect(link).toHaveClass(
      'focus-visible:border-transparent',
      'dark:focus-visible:border-transparent',
    );
  });

  it('opts out of the browser outline with data-focus-ring and no outline-none', () => {
    render(<Link to='/library'>Library</Link>);
    const link = screen.getByRole('link', { name: 'Library' });
    expect(link).toHaveAttribute('data-focus-ring', '');
    expect(link).not.toHaveClass('outline-none');
  });

  it('carries data-focus-ring through to the declared implementation', () => {
    render(
      <TestConsumerLink>
        <Link to='/library'>Library</Link>
      </TestConsumerLink>,
    );
    expect(screen.getByRole('link', { name: 'Library' })).toHaveAttribute('data-focus-ring', '');
  });

  it('carries one focus treatment inside a slotted button, not two', () => {
    render(
      <Button asChild>
        <Link to='/library'>Library</Link>
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'Library' });
    const classes = link.className.split(/\s+/);
    expect(classes.filter(name => name === 'focus-visible:ring-2')).toHaveLength(1);
    expect(classes.filter(name => name === BaseRingColorClass)).toHaveLength(1);
  });

  it('yields to the button where the two treatments actually differ', () => {
    render(
      <Button asChild variant='destructive'>
        <Link to='/library'>Library</Link>
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'Library' });
    expect(link).toHaveClass('focus-visible:ring-destructive/20');
    expect(link.className).not.toContain(BaseRingColorClass);
  });

  it('yields to a sidebar item, which rings itself in the rail surface tint', () => {
    render(
      <TooltipProvider>
        <Sidebar aria-label='Primary' width={240}>
          <SidebarItem
            icon={Glyph}
            label='Library'
            render={<Link to='/library'>Library</Link>}
            value='library'
          />
        </Sidebar>
      </TooltipProvider>,
    );
    const link = screen.getByRole('link', { name: /Library/ });
    expect(link).toHaveClass('focus-visible:ring-primary/60');
    expect(link.className).not.toContain(BaseRingColorClass);
  });
});
