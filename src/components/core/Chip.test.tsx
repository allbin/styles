import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/render';
import Chip from './Chip';

describe('Chip', () => {
  it('is static text without onClick', () => {
    renderWithProviders(<Chip name="Draft" />);

    expect(screen.getByText('Draft').tagName).toBe('SPAN');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('is a button with onClick', async () => {
    const onClick = vi.fn();
    const { user } = renderWithProviders(
      <Chip name="Filter" filled={false} onClick={onClick} />,
    );

    const chip = screen.getByRole('button', { name: 'Filter' });
    expect(chip).toHaveClass('bg-background-50');
    await user.click(chip);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('points a tooltip at itself and is described by its description', () => {
    renderWithProviders(
      <Chip id="status" name="Late" description="More than 5 min late" />,
    );

    const chip = screen.getByText('Late');
    expect(chip).toHaveAttribute('data-tooltip-id', 'status-tooltip');
    expect(chip).toHaveAttribute('tabindex', '0');
    expect(chip).toHaveAccessibleDescription('More than 5 min late');
  });
});
