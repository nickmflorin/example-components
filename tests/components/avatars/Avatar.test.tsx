import { renderToString } from 'react-dom/server';

import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { AvatarProps } from '../../../src/components/avatars/Avatar';

import { Avatar } from '../../../src/components/avatars/Avatar';
import { AvatarSize } from '../../../src/components/avatars/types';

describe('Avatar', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each<[string, AvatarProps, string]>([
    ['the initials it is given', { initials: 'ZZ', size: AvatarSize.Md }, 'ZZ'],
    ['the initials parsed from the name', { name: 'Jordan Avery', size: AvatarSize.Md }, 'JA'],
  ])('shows %s', (_label, props, initials) => {
    render(<Avatar {...props} />);
    expect(screen.getByText(initials)).toBeInTheDocument();
  });

  it('renders the photo in place of the initials when it is given an image url', () => {
    render(<Avatar alt='Jordan Avery' imageUrl='/jordan.png' name='Jordan Avery' size='md' />);
    expect(screen.getByRole('img', { name: 'Jordan Avery' })).toHaveAttribute('src', '/jordan.png');
    expect(screen.queryByText('JA')).not.toBeInTheDocument();
  });

  it('passes the responsive image sources to the image', () => {
    render(
      <Avatar
        alt='Jordan Avery'
        imageSizes={{ sizes: '(min-width: 1024px) 128px, 56px', srcSet: '/jordan-2x.png 2x' }}
        imageUrl='/jordan.png'
        name='Jordan Avery'
        size='md'
      />,
    );
    const image = screen.getByRole('img', { name: 'Jordan Avery' });
    expect(image).toHaveAttribute('srcset', '/jordan-2x.png 2x');
    expect(image).toHaveAttribute('sizes', '(min-width: 1024px) 128px, 56px');
  });

  it.each<[string, null | undefined]>([
    ['null', null],
    ['undefined', undefined],
  ])('falls back to the initials when the image url is %s', (_case, imageUrl) => {
    render(<Avatar imageUrl={imageUrl} name='Jordan Avery' size='md' />);
    expect(screen.getByText('JA')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('renders the smallest size as a 28px circle with 10px initials', () => {
    render(<Avatar data-testid='avatar' name='Jordan Avery' size={AvatarSize.Xxs} />);
    expect(screen.getByTestId('avatar')).toHaveClass('size-7');
    expect(screen.getByText('JA')).toHaveClass('text-[0.625rem]');
  });

  it('lays a tint over the image when it is tinted', () => {
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true);
    vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(40);
    render(<Avatar imageUrl='/jordan.jpg' initials='JA' isTinted size='sm' />);
    expect(screen.getByRole('presentation')).toHaveAttribute('src', '/jordan.jpg');
    expect(screen.getByTestId('avatar-tint')).toBeInTheDocument();
  });

  it('renders the image and its tint visible in a server render', () => {
    const view = renderToString(<Avatar imageUrl='/jordan.jpg' initials='JA' isTinted size='sm' />);
    expect(view).toContain('opacity-100');
    expect(view).not.toContain('opacity-0');
    expect(view).toContain('data-testid="avatar-tint"');
  });

  it('hides the image and its tint while it is not complete at mount', () => {
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(false);
    render(<Avatar imageUrl='/jordan.jpg' initials='JA' isTinted size='sm' />);
    const image = screen.getByRole('presentation');
    expect(image).toHaveClass('opacity-0');
    expect(image).not.toHaveAttribute('data-loaded');
    expect(screen.queryByTestId('avatar-tint')).not.toBeInTheDocument();
  });

  it('shows the image and its tint once a load event arrives', () => {
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(false);
    render(<Avatar imageUrl='/jordan.jpg' initials='JA' isTinted size='sm' />);
    const image = screen.getByRole('presentation');
    fireEvent.load(image);
    expect(image).toHaveClass('opacity-100');
    expect(image).toHaveAttribute('data-loaded');
    expect(screen.getByTestId('avatar-tint')).toBeInTheDocument();
  });

  it('shows an image that is already complete at mount at once', () => {
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true);
    vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(40);
    render(<Avatar imageUrl='/jordan.jpg' initials='JA' isTinted size='sm' />);
    expect(screen.getByRole('presentation')).toHaveClass('opacity-100');
    expect(screen.getByRole('presentation')).toHaveAttribute('data-loaded');
    expect(screen.getByTestId('avatar-tint')).toBeInTheDocument();
  });

  it.each<[string, string]>([
    ['a svg path with no width', '/logo.svg'],
    ['a svg path with a query string', '/logo.svg?v=2'],
    ['a svg path with a hash', '/logo.svg#mark'],
    ['a svg data url', 'data:image/svg+xml;utf8,<svg/>'],
  ])('keeps %s that is complete with no width', (_label, imageUrl) => {
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true);
    vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(0);
    render(<Avatar imageUrl={imageUrl} initials='JA' size='sm' />);
    expect(screen.getByRole('presentation')).toHaveClass('opacity-100');
    expect(screen.queryByText('JA')).not.toBeInTheDocument();
  });

  it.each<[string, string]>([
    ['a non-svg path', '/broken.jpg'],
    ['a non-svg path whose query names an svg', '/broken.jpg?file=a.svg'],
  ])('falls back for %s that is complete with no width', (_label, imageUrl) => {
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true);
    vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(0);
    render(<Avatar imageUrl={imageUrl} initials='JA' size='sm' />);
    expect(screen.getByText('JA')).toBeInTheDocument();
    expect(screen.queryByRole('presentation')).not.toBeInTheDocument();
  });

  it('trims the initials to the capitals so they sit centered in the circle', () => {
    render(<Avatar initials='JA' size='sm' />);
    expect(screen.getByText('JA')).toHaveClass(
      'leading-none',
      '[text-box:trim-both_cap_alphabetic]',
    );
  });

  it('lays no tint over the image by default', () => {
    render(<Avatar imageUrl='/jordan.jpg' initials='JA' size='sm' />);
    expect(screen.queryByTestId('avatar-tint')).not.toBeInTheDocument();
  });

  it('lays no tint where there is no image, even when tinted', () => {
    render(<Avatar initials='JA' isTinted size='sm' />);
    expect(screen.getByText('JA')).toBeInTheDocument();
    expect(screen.queryByTestId('avatar-tint')).not.toBeInTheDocument();
  });

  it('withdraws the tint along with an image that fails to load, even when tinted', () => {
    render(<Avatar imageUrl='/broken.jpg' initials='JA' isTinted size='sm' />);
    fireEvent.error(screen.getByRole('presentation'));
    expect(screen.getByText('JA')).toBeInTheDocument();
    expect(screen.queryByTestId('avatar-tint')).not.toBeInTheDocument();
  });

  it('falls back to the initials for an image already complete with no width at mount', () => {
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true);
    render(<Avatar imageUrl='/broken.jpg' initials='JA' size='sm' />);
    expect(screen.getByText('JA')).toBeInTheDocument();
    expect(screen.queryByRole('presentation')).not.toBeInTheDocument();
  });
});
