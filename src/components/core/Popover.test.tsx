import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/render';
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from './Popover';

describe('Popover', () => {
  it('opens from its trigger and closes again', async () => {
    const { user } = renderWithProviders(
      <Popover>
        <PopoverTrigger>Details</PopoverTrigger>
        <PopoverContent aria-label="Details">
          <p>Popover body</p>
          <PopoverClose>Close</PopoverClose>
        </PopoverContent>
      </Popover>,
    );

    expect(screen.queryByText('Popover body')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Details' }));
    expect(screen.getByRole('dialog', { name: 'Details' })).toHaveClass('z-60');

    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByText('Popover body')).not.toBeInTheDocument();
  });

  it('renders in place with disablePortal', async () => {
    const { user, container } = renderWithProviders(
      <Popover>
        <PopoverTrigger>Details</PopoverTrigger>
        <PopoverContent disablePortal>Inline body</PopoverContent>
      </Popover>,
    );

    await user.click(screen.getByRole('button', { name: 'Details' }));
    expect(container).toContainElement(screen.getByText('Inline body'));
  });
});
