import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Markdown } from '../Markdown';

const Rich = `# H1
## H2
### H3
#### H4

Para with [link](https://example.com) and \`inline code\`.

- bullet item

1. numbered item

> a quote

---

\`\`\`js
const block = 1;
\`\`\`

| A | B |
| - | - |
| c | ~~d~~ |
`;

const SizeCases: [string, string][] = [
  ['rendered markdown', Rich],
  ['the empty fallback', '   '],
];

describe('Markdown', () => {
  it.each(SizeCases)(
    'takes the narrowest step with no container above it around %s',
    (_label, content) => {
      render(<Markdown data-testid='markdown'>{content}</Markdown>);
      expect(screen.getByTestId('markdown')).toHaveClass('text-sm');
    },
  );

  it.each(SizeCases)('steps with the column it is read in around %s', (_label, content) => {
    render(<Markdown data-testid='markdown'>{content}</Markdown>);
    expect(screen.getByTestId('markdown')).toHaveClass('@min-markdown-wide/markdown:text-base');
  });

  it.each(SizeCases)(
    'holds its size at the middle stop, which buys room around %s',
    (_label, content) => {
      render(<Markdown data-testid='markdown'>{content}</Markdown>);
      expect(screen.getByTestId('markdown').className).not.toMatch(/@min-markdown\/markdown:text-/);
    },
  );

  it.each(SizeCases)('owns its outer edges and its white space around %s', (_label, content) => {
    render(<Markdown data-testid='markdown'>{content}</Markdown>);
    expect(screen.getByTestId('markdown')).toHaveClass(
      'whitespace-normal',
      '[&_>*:first-child]:mt-0',
      '[&_>*:last-child]:mb-0',
    );
  });

  it.each(SizeCases)("merges the caller's own font size around %s", (_label, content) => {
    render(
      <Markdown className='text-lg' data-testid='markdown'>
        {content}
      </Markdown>,
    );
    expect(screen.getByTestId('markdown')).toHaveClass('text-lg');
  });

  it('renders every heading level the source declares', () => {
    render(<Markdown>{Rich}</Markdown>);
    expect(screen.getByRole('heading', { level: 1, name: 'H1' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'H2' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'H3' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 4, name: 'H4' })).toBeInTheDocument();
  });

  it('renders both list forms with their items', () => {
    render(<Markdown>{Rich}</Markdown>);
    expect(screen.getAllByRole('list')).toHaveLength(2);
    expect(screen.getByText('bullet item')).toBeInTheDocument();
    expect(screen.getByText('numbered item')).toBeInTheDocument();
  });

  it('renders the separator, the quote and the fenced block', () => {
    render(<Markdown>{Rich}</Markdown>);
    expect(screen.getByRole('separator')).toBeInTheDocument();
    expect(screen.getByText('a quote')).toBeInTheDocument();
    expect(screen.getByText('const block = 1;')).toBeInTheDocument();
  });

  it('renders a GFM table with its head, its body and its strikethrough cell', () => {
    render(<Markdown>{Rich}</Markdown>);
    const table = screen.getByRole('table');
    expect(within(table).getByRole('columnheader', { name: 'A' })).toBeInTheDocument();
    expect(within(table).getAllByRole('rowgroup')).toHaveLength(2);
    expect(within(table).getByRole('cell', { name: 'c' })).toBeInTheDocument();
    expect(screen.getByText('d')).toBeInTheDocument();
  });

  it("merges the caller's class onto the block itself", () => {
    render(
      <Markdown className='extra' data-testid='markdown'>
        {Rich}
      </Markdown>,
    );
    expect(screen.getByTestId('markdown')).toHaveClass('extra');
  });

  it('opens links in a new tab safely', () => {
    render(<Markdown>[go](https://example.com)</Markdown>);
    const link = screen.getByRole('link', { name: 'go' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('surfaces inline code and leaves a fenced block without one', () => {
    render(<Markdown>{'`inline`\n\n```js\nblock\n```'}</Markdown>);
    expect(screen.getByText('inline')).toHaveClass('bg-muted');
    expect(screen.getByText('block')).not.toHaveClass('bg-muted');
  });

  it.each<[string, string]>([
    ['link', 'link'],
    ['list', 'list'],
    ['list item', 'listitem'],
    ['heading', 'heading'],
    ['table', 'table'],
    ['table header cell', 'columnheader'],
    ['table cell', 'cell'],
    ['separator', 'separator'],
  ])("leaves react-markdown's node prop off every %s it renders", (_label, role) => {
    render(<Markdown>{Rich}</Markdown>);
    for (const element of screen.getAllByRole(role)) {
      expect(element).not.toHaveAttribute('node');
    }
  });

  it("leaves react-markdown's node prop off paragraphs and inline code", () => {
    render(<Markdown>Para with `inline code`.</Markdown>);
    expect(screen.getByText('inline code')).not.toHaveAttribute('node');
    expect(screen.getByText(/Para with/)).not.toHaveAttribute('node');
  });

  it('shows the default empty fallback for whitespace-only content', () => {
    render(<Markdown>{'   '}</Markdown>);
    expect(screen.getByText('No content.')).toBeInTheDocument();
  });

  it('shows a custom empty fallback', () => {
    const empty = '';
    render(<Markdown emptyFallback='Nothing here'>{empty}</Markdown>);
    expect(screen.getByText('Nothing here')).toBeInTheDocument();
  });

  it('merges an override onto the element it names, over the step already there', () => {
    render(<Markdown overrides={{ h1: 'text-5xl' }}>{'# H1\n\n## H2'}</Markdown>);
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveClass('text-5xl');
    expect(heading).not.toHaveClass('text-xl');
  });

  it('leaves an element no override names on its own step', () => {
    render(<Markdown overrides={{ blockquote: 'text-primary' }}>{'# H1\n\n> a quote'}</Markdown>);
    expect(screen.getByRole('heading', { level: 1 })).toHaveClass('text-xl');
  });

  it('reaches every element an override can name', () => {
    render(
      <Markdown overrides={{ hr: 'border-primary', li: 'marker:text-primary', td: 'align-middle' }}>
        {Rich}
      </Markdown>,
    );
    expect(screen.getByRole('separator')).toHaveClass('border-primary');
    expect(screen.getAllByRole('listitem')[0]).toHaveClass('marker:text-primary');
    expect(screen.getByRole('cell', { name: 'c' })).toHaveClass('align-middle');
  });

  it('renders bold and heading markup without leaving raw markers visible', () => {
    const content = '## Next steps\n\nFocus on **active listening** this week.';
    render(<Markdown data-testid='markdown'>{content}</Markdown>);
    expect(screen.getByRole('heading', { level: 2, name: 'Next steps' })).toBeInTheDocument();
    expect(screen.getByText('active listening').tagName).toBe('STRONG');
    expect(screen.getByTestId('markdown').textContent).not.toContain('##');
    expect(screen.getByTestId('markdown').textContent).not.toContain('**');
  });

  it('renders numbered lists as list items, never as raw digit markers', () => {
    render(<Markdown>{'1. Restate what you heard\n2. Ask one clarifying question'}</Markdown>);
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('Restate what you heard');
    expect(items[1]).toHaveTextContent('Ask one clarifying question');
  });

  it('never turns embedded HTML into a real element, leaving the tag as inert text', () => {
    const malicious =
      'Great work this week! <img src="x" onerror="window.__markdownXssFired = true" /> Keep ' +
      'going.';
    render(<Markdown data-testid='markdown'>{malicious}</Markdown>);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(Object.hasOwn(window, '__markdownXssFired')).toBe(false);
    expect(screen.getByTestId('markdown').textContent).toContain('<img');
    expect(screen.getByTestId('markdown').textContent).toContain('Keep going.');
  });
});
