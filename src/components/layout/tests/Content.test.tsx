import type { FC } from 'react';
import { createRef } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Content } from '../frame/Content';

const ContentRegionClasses =
  'relative flex h-full max-h-full min-h-full min-w-0 grow flex-col overflow-hidden';

const TestDefaultContent: FC = () => (
  <Content data-testid='content'>
    <p>Page content</p>
  </Content>
);

const TestDivContent: FC = () => (
  <Content component='div' data-testid='content'>
    <p>Page content</p>
  </Content>
);

const TestMainContent: FC = () => (
  <Content component='main' data-testid='content'>
    <p>Page content</p>
  </Content>
);

describe('Content', () => {
  it.each<{ readonly label: string; readonly Region: FC; readonly tagName: string }>([
    { label: 'no component prop', Region: TestDefaultContent, tagName: 'DIV' },
    { label: "component='div'", Region: TestDivContent, tagName: 'DIV' },
    { label: "component='main'", Region: TestMainContent, tagName: 'MAIN' },
  ])(
    'renders the region as a $tagName element carrying the row-item classes given $label',
    ({ Region, tagName }) => {
      render(<Region />);
      const content = screen.getByTestId('content');
      expect(content.tagName).toBe(tagName);
      expect(content.className).toBe(ContentRegionClasses);
      expect(content).toContainElement(screen.getByText('Page content'));
    },
  );

  it.each<{ readonly label: string; readonly Region: FC }>([
    { label: 'a div', Region: TestDefaultContent },
    { label: 'an explicitly requested div', Region: TestDivContent },
    { label: 'a main element', Region: TestMainContent },
  ])('keeps the component prop off the $label it renders', ({ Region }) => {
    render(<Region />);
    expect(screen.getByTestId('content').getAttribute('component')).toBeNull();
  });

  it('lets a consumer class win a conflict with a default', () => {
    render(
      <Content className='min-w-full' data-testid='content'>
        <p>Page content</p>
      </Content>,
    );
    const classes = screen.getByTestId('content').className.split(' ');
    expect(classes).toContain('min-w-full');
    expect(classes).not.toContain('min-w-0');
  });

  it('keeps its overflow ahead of a caller class, and still takes other caller classes', () => {
    render(
      <Content className='overflow-visible rounded-lg' data-testid='content'>
        <p>Page content</p>
      </Content>,
    );
    const classes = screen.getByTestId('content').className.split(' ');
    expect(classes).toContain('overflow-hidden');
    expect(classes).not.toContain('overflow-visible');
    expect(classes).toContain('rounded-lg');
  });

  it('forwards the full prop surface of the div it wraps, the ref included', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Content data-role='content' data-testid='content' id='page-content' ref={ref}>
        <p>Page content</p>
      </Content>,
    );
    const content = screen.getByTestId('content');
    expect(content.id).toBe('page-content');
    expect(content.dataset.role).toBe('content');
    expect(ref.current).toBe(content);
  });

  it('forwards the full prop surface of the main element it wraps, the ref included', () => {
    const ref = createRef<HTMLElement>();
    render(
      <Content component='main' data-role='content' data-testid='content' id='page-main' ref={ref}>
        <p>Page content</p>
      </Content>,
    );
    const content = screen.getByTestId('content');
    expect(content.id).toBe('page-main');
    expect(content.dataset.role).toBe('content');
    expect(ref.current).toBe(content);
  });
});
