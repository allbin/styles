import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/render';
import Image from './Image';

describe('Image', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('remounts the image after a failure, on a timer and when back online', () => {
    const onError = vi.fn();
    renderWithProviders(<Image src="/logo.png" alt="Logo" onError={onError} />);

    const first = screen.getByRole('img', { name: 'Logo' });
    fireEvent.error(first);
    expect(onError).toHaveBeenCalledTimes(1);

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    const second = screen.getByRole('img', { name: 'Logo' });
    expect(second).not.toBe(first);

    fireEvent.error(second);
    act(() => {
      window.dispatchEvent(new Event('online'));
    });
    expect(screen.getByRole('img', { name: 'Logo' })).not.toBe(second);
  });

  it('shows the fallback while the image has failed', () => {
    renderWithProviders(
      <Image src="/logo.png" alt="Logo" fallback={<span>AB</span>} />,
    );

    fireEvent.error(screen.getByRole('img', { name: 'Logo' }));
    expect(screen.getByText('AB')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByRole('img', { name: 'Logo' })).toBeInTheDocument();
  });
});
