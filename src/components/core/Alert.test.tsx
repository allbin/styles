import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/render';
import Alert from './Alert';

describe('Alert', () => {
  it('defaults to a polite info status', () => {
    renderWithProviders(<Alert>Info body</Alert>);

    const alert = screen.getByRole('status');
    expect(alert).toHaveClass('border-blue-600');
    expect(alert).toHaveTextContent('Info body');
  });

  it('interrupts for errors and warnings and renders the title', () => {
    const { rerender } = renderWithProviders(
      <Alert severity="error" title="Failed">
        Something went wrong
      </Alert>,
    );
    expect(screen.getByRole('alert')).toHaveClass('bg-red-100', 'text-red-800');
    expect(screen.getByText('Failed')).toBeInTheDocument();

    rerender(<Alert severity="warning">Careful</Alert>);
    expect(screen.getByRole('alert')).toHaveClass('border-yellow-600');

    rerender(<Alert severity="success">Saved</Alert>);
    expect(screen.getByRole('status')).toHaveClass('border-green-600');
  });

  it('has no live role when it should not announce itself', () => {
    renderWithProviders(
      <Alert severity="warning" announce={false}>
        Already on screen
      </Alert>,
    );

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('replaces or hides the icon and renders an action', () => {
    const { container, rerender } = renderWithProviders(
      <Alert
        icon={<svg data-testid="custom" />}
        action={<button>Retry</button>}
      >
        Body
      </Alert>,
    );
    expect(screen.getByTestId('custom')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();

    rerender(<Alert icon={null}>Body</Alert>);
    expect(container.querySelector('svg')).not.toBeInTheDocument();
  });
});
