import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/render';
import Button from './Button';

describe('Button', () => {
  it('renders a plain button that reports clicks', async () => {
    const onClick = vi.fn();
    const { user } = renderWithProviders(
      <Button onClick={onClick}>Save</Button>,
    );

    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveAttribute('type', 'button');

    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('ignores clicks while disabled', async () => {
    const onClick = vi.fn();
    const { user } = renderWithProviders(
      <Button disabled onClick={onClick}>
        Save
      </Button>,
    );

    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('shows a spinner instead of its icons and blocks clicks while loading', async () => {
    const onClick = vi.fn();
    const { user } = renderWithProviders(
      <Button
        loading
        onClick={onClick}
        startIcon={<span data-testid="start-icon" />}
      >
        Save
      </Button>,
    );

    const button = screen.getByRole('button', { name: /Save/ });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('status', { name: 'Laddar' })).toBeInTheDocument();
    expect(screen.queryByTestId('start-icon')).not.toBeInTheDocument();

    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('renders a link when given an href', () => {
    renderWithProviders(
      <Button href="https://example.com" target="_blank">
        Docs
      </Button>,
    );

    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link).toHaveAttribute('href', 'https://example.com');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).not.toHaveAttribute('type');
  });
});
