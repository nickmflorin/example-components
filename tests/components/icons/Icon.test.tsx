import type { ComponentProps, FC } from 'react';

import { render, screen } from '@testing-library/react';
import { Bookmark } from 'lucide-react';
import { describe, expect, it } from 'vitest';

import type { IconProps } from '../../../src/components/icons/Icon';
import type { IconSource } from '../../../src/lib/icons';

import { IconSize } from '../../../src/appearance/enums';
import { Icon } from '../../../src/components/icons/Icon';

const PlainMark: FC = () => <svg data-testid='mark' />;
const ForwardingMark: FC<ComponentProps<'svg'>> = props => <svg {...props} data-testid='mark' />;

describe('Icon', () => {
  it('renders the same markup whether the icon arrives as a component or as an element', () => {
    const { container, unmount } = render(<Icon icon={PlainMark} />);
    const fromComponent = container.innerHTML;
    unmount();
    expect(render(<Icon icon={<PlainMark />} />).container.innerHTML).toBe(fromComponent);
  });

  it("renders a plain function component, which is what this library's own marks are", () => {
    render(<Icon icon={PlainMark} />);
    expect(screen.getByTestId('mark')).toBeInTheDocument();
  });

  it.each<[string, IconSource, string]>([
    ['a string', 'star', 'star'],
    ['a number', 12, '12'],
  ])('renders %s as the output it already is', (_case, icon, text) => {
    render(
      <div data-testid='slot'>
        <Icon icon={icon} />
      </div>,
    );
    expect(screen.getByTestId('slot')).toHaveTextContent(text);
  });

  it('lands its props on an icon given as a component', () => {
    render(<Icon className='size-4' data-testid='mark' icon={Bookmark} />);
    expect(screen.getByTestId('mark')).toHaveClass('size-4');
  });

  it('merges its props onto an icon given as an element', () => {
    render(<Icon className='size-4' data-slot='icon' icon={<ForwardingMark />} />);
    expect(screen.getByTestId('mark')).toHaveClass('size-4');
    expect(screen.getByTestId('mark')).toHaveAttribute('data-slot', 'icon');
  });

  it('drops its props on a node with no element to carry them', () => {
    const { container } = render(<Icon data-slot='icon' icon='star' />);
    expect(container.innerHTML).toBe('star');
  });

  it('adds no size class and keeps the caller class as given when size is omitted', () => {
    render(<Icon className='size-4' data-testid='mark' icon={Bookmark} />);
    expect(screen.getByTestId('mark')).toHaveClass('size-4');
    expect(screen.getByTestId('mark').getAttribute('class')).not.toMatch(/size-icon-/);
  });

  it.each<IconSize>([IconSize.Xs, IconSize.Sm, IconSize.Md, IconSize.Lg, IconSize.Xl])(
    'applies the %s size class',
    size => {
      render(<Icon data-testid='mark' icon={Bookmark} size={size} />);
      expect(screen.getByTestId('mark')).toHaveClass(`size-icon-${size}`);
    },
  );

  it('lets an explicit size win over a conflicting caller class', () => {
    render(<Icon className='size-4' data-testid='mark' icon={Bookmark} size={IconSize.Lg} />);
    expect(screen.getByTestId('mark')).toHaveClass('size-icon-lg');
    expect(screen.getByTestId('mark')).not.toHaveClass('size-4');
  });

  it('keeps a caller class that does not conflict beside the size class', () => {
    render(<Icon className='text-red-500' data-testid='mark' icon={Bookmark} size={IconSize.Sm} />);
    expect(screen.getByTestId('mark')).toHaveClass('text-red-500', 'size-icon-sm');
  });

  it('lets the scale size beat the size class an element carries', () => {
    render(<Icon icon={<svg className='size-[12px]' data-testid='mark' />} size={IconSize.Sm} />);
    expect(screen.getByTestId('mark')).toHaveClass('size-icon-sm');
    expect(screen.getByTestId('mark')).not.toHaveClass('size-[12px]');
  });

  it('keeps the size class an element carries when no size is given', () => {
    render(<Icon icon={<svg className='size-[12px]' data-testid='mark' />} />);
    expect(screen.getByTestId('mark')).toHaveClass('size-[12px]');
  });

  it.each<[string, Pick<IconProps, 'className' | 'icon' | 'size'>, readonly string[]]>([
    [
      'a component source',
      { className: 'mt-1', icon: Bookmark, size: IconSize.Sm },
      ['mt-1', 'size-icon-sm'],
    ],
    [
      'a caller className',
      { className: 'size-4 self-center', icon: Bookmark },
      ['size-4', 'self-center'],
    ],
  ])('keeps the size and caller classes of %s while loading', (_case, iconProps, classes) => {
    const { rerender } = render(<Icon {...iconProps} data-testid='mark' />);
    expect(screen.getByTestId('mark')).toHaveClass(...classes);
    rerender(<Icon {...iconProps} data-testid='mark' isLoading />);
    expect(screen.getByTestId('mark')).toHaveClass('animate-spin', ...classes);
    expect(screen.getByTestId('mark')).toHaveAttribute('data-loading');
  });

  it("keeps an element source's id, fill class and children off the spinner", () => {
    render(
      <Icon
        data-testid='mark'
        icon={
          <svg className='fill-current' id='source-mark'>
            <path data-testid='mark-path' />
          </svg>
        }
        isLoading
      />,
    );
    expect(screen.getByTestId('mark')).toHaveClass('animate-spin');
    expect(screen.getByTestId('mark')).not.toHaveClass('fill-current');
    expect(screen.getByTestId('mark')).not.toHaveAttribute('id');
    expect(screen.queryByTestId('mark-path')).not.toBeInTheDocument();
  });

  it('shows the spinner in place of a source with no element to style while loading', () => {
    render(
      <div data-testid='slot'>
        <Icon data-testid='mark' icon='star' isLoading />
      </div>,
    );
    expect(screen.getByTestId('mark')).toHaveClass('animate-spin');
    expect(screen.getByTestId('slot')).not.toHaveTextContent('star');
  });

  it('applies the size class on an icon given as an element', () => {
    render(<Icon className='text-red-500' icon={<svg data-testid='mark' />} size={IconSize.Xl} />);
    expect(screen.getByTestId('mark')).toHaveClass('size-icon-xl', 'text-red-500');
  });
});
