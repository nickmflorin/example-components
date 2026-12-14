import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { toast, Toaster } from '../../../src/shadcn/sonner';

describe('Toaster', () => {
  beforeAll(() => {
    // The package sonner resolves theme="system" via matchMedia, which jsdom doesn't implement
    Object.defineProperty(window, 'matchMedia', {
      value: vi.fn().mockImplementation((query: string) => ({
        addEventListener: vi.fn(),
        addListener: vi.fn(),
        dispatchEvent: vi.fn(),
        matches: false,
        media: query,
        onchange: null,
        removeEventListener: vi.fn(),
        removeListener: vi.fn(),
      })),
      writable: true,
    });
  });

  afterEach(() => {
    act(() => {
      toast.dismiss();
    });
  });

  it('renders nothing until a toast fires', () => {
    render(<Toaster />);
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('renders the notification region with the given theme once a toast fires', async () => {
    expect.hasAssertions();
    render(<Toaster theme='dark' />);
    act(() => {
      toast('hello from sonner');
    });
    expect(await screen.findByText('hello from sonner')).toBeInTheDocument();
    const toaster = screen.getByRole('list');
    expect(toaster).toHaveAttribute('data-sonner-toaster');
    expect(toaster).toHaveAttribute('data-sonner-theme', 'dark');
  });

  it('defaults to system theme (light under the jsdom matchMedia stub)', async () => {
    expect.hasAssertions();
    render(<Toaster />);
    act(() => {
      toast('system theme');
    });
    await screen.findByText('system theme');
    const toaster = screen.getByRole('list');
    expect(toaster).toHaveAttribute('data-sonner-toaster');
    expect(toaster).toHaveAttribute('data-sonner-theme', 'light');
  });

  it('forwards additional props to sonner', async () => {
    expect.hasAssertions();
    render(<Toaster position='top-center' />);
    act(() => {
      toast('positioned');
    });
    await screen.findByText('positioned');
    const toaster = screen.getByRole('list');
    expect(toaster).toHaveAttribute('data-sonner-toaster');
    expect(toaster).toHaveAttribute('data-x-position', 'center');
  });

  it('re-exports the sonner toast function', () => {
    expect(toast).toBeTypeOf('function');
    expect(toast.error).toBeTypeOf('function');
  });
});
