import { act } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { renderWithProviders } from '@/test/render';
import Toast from '@/components/core/Toast';
import Button from '@/components/core/Button';
import { toast } from './useToast';

describe('toast', () => {
  afterEach(() => {
    act(() => toast.dismiss());
  });

  it('announces errors as alerts', async () => {
    renderWithProviders(<Toast animations={false} />);
    act(() => {
      toast.error({ title: 'Could not save' });
    });

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not save',
    );
  });

  it('announces other toasts as status messages', async () => {
    renderWithProviders(<Toast animations={false} />);
    act(() => {
      toast.success({ title: 'Saved' });
    });

    expect(await screen.findByRole('status')).toHaveTextContent('Saved');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('can be closed with its labelled close button', async () => {
    const { user } = renderWithProviders(<Toast animations={false} />);
    act(() => {
      toast.info({ title: 'Heads up' });
    });

    await user.click(
      await screen.findByRole('button', {
        name: /^(Stäng meddelande|Close message)$/,
      }),
    );
    // Without an animation to wait for, the toast leaves right away.
    await waitFor(() =>
      expect(screen.queryByText('Heads up')).not.toBeInTheDocument(),
    );
  });

  it('shows an action in the toast', async () => {
    const onReload = vi.fn();
    const { user } = renderWithProviders(<Toast animations={false} />);
    act(() => {
      toast.warning(
        {
          title: 'A new version is available',
          action: <Button onClick={onReload}>Reload</Button>,
        },
        { autoClose: false },
      );
    });

    const status = await screen.findByRole('status');
    const reload = screen.getByRole('button', { name: 'Reload' });
    expect(status).toContainElement(reload);

    await user.click(reload);
    expect(onReload).toHaveBeenCalledTimes(1);
    // Acting does not close the toast; the action decides what happens next.
    expect(screen.getByText('A new version is available')).toBeInTheDocument();
  });
});
