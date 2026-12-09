import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/render';
import IconButton from './IconButton';

describe('IconButton', () => {
  it('is named by its aria-label', async () => {
    const onClick = vi.fn();
    const { user } = renderWithProviders(
      <IconButton
        aria-label="Delete"
        icon={<svg data-testid="icon" />}
        onClick={onClick}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });

  it('shows a spinner instead of the icon and blocks clicks while loading', async () => {
    const onClick = vi.fn();
    const { user } = renderWithProviders(
      <IconButton
        aria-label="Delete"
        loading
        icon={<svg data-testid="icon" />}
        onClick={onClick}
      />,
    );

    const button = screen.getByRole('button', { name: 'Delete' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(screen.getAllByRole('status')).toHaveLength(1);
    expect(screen.queryByTestId('icon')).not.toBeInTheDocument();

    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('passes its tooltip to the button', () => {
    renderWithProviders(
      <IconButton
        id="delete"
        toolTip="Delete row"
        aria-label="Delete"
        icon={<svg />}
      />,
    );

    expect(screen.getByRole('button', { name: 'Delete' })).toHaveAttribute(
      'data-tooltip-content',
      'Delete row',
    );
  });
});
