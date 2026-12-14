import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Avatar } from '../../../src/components/avatars/Avatar';

describe('Avatar image and fallback', () => {
  it('renders the image, and not the fallback, while the image has not failed', () => {
    render(<Avatar alt='Jordan Avery' imageUrl='/jordan.png' initials='JA' size='md' />);
    expect(screen.getByRole('img', { name: 'Jordan Avery' })).toHaveAttribute('src', '/jordan.png');
    expect(screen.queryByText('JA')).not.toBeInTheDocument();
  });

  it('renders the fallback when there is no image', () => {
    render(<Avatar initials='JA' size='md' />);
    expect(screen.getByText('JA')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('replaces the image with the fallback when the image fails to load', () => {
    render(<Avatar alt='Jordan Avery' imageUrl='/broken.png' initials='JA' size='md' />);
    fireEvent.error(screen.getByRole('img', { name: 'Jordan Avery' }));
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByText('JA')).toBeInTheDocument();
  });

  it('keeps the image transparent until it loads, then shows it', () => {
    render(<Avatar alt='Jordan Avery' imageUrl='/jordan.png' initials='JA' size='md' />);
    const image = screen.getByRole('img', { name: 'Jordan Avery' });
    expect(image).toHaveClass('opacity-0');
    expect(image).not.toHaveAttribute('data-loaded');
    fireEvent.load(image);
    expect(image).toHaveClass('opacity-100');
    expect(image).toHaveAttribute('data-loaded', '');
  });

  it('shows an image the browser finished before the component attached', () => {
    const complete = vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true);
    const width = vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(96);
    render(<Avatar alt='Jordan Avery' imageUrl='/cached.png' initials='JA' size='md' />);
    expect(screen.getByRole('img', { name: 'Jordan Avery' })).toHaveAttribute('data-loaded', '');
    complete.mockRestore();
    width.mockRestore();
  });

  it('fades a new image in again after the source changes', () => {
    const { rerender } = render(
      <Avatar alt='Jordan Avery' imageUrl='/jordan.png' initials='JA' size='md' />,
    );
    fireEvent.load(screen.getByRole('img', { name: 'Jordan Avery' }));
    rerender(<Avatar alt='Jordan Avery' imageUrl='/jordan-2.png' initials='JA' size='md' />);
    expect(screen.getByRole('img', { name: 'Jordan Avery' })).toHaveClass('opacity-0');
  });

  it('tries a new image after the previous one failed', () => {
    const { rerender } = render(
      <Avatar alt='Jordan Avery' imageUrl='/broken.png' initials='JA' size='md' />,
    );
    fireEvent.error(screen.getByRole('img', { name: 'Jordan Avery' }));
    rerender(<Avatar alt='Jordan Avery' imageUrl='/working.png' initials='JA' size='md' />);
    expect(screen.getByRole('img', { name: 'Jordan Avery' })).toHaveAttribute(
      'src',
      '/working.png',
    );
    expect(screen.queryByText('JA')).not.toBeInTheDocument();
  });
});
