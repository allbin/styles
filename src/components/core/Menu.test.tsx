import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/render';
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  MenuTrigger,
} from './Menu';

describe('Menu', () => {
  it('opens, marks the selected item and selects an item', async () => {
    const onSelect = vi.fn();
    const { user } = renderWithProviders(
      <Menu>
        <MenuTrigger>Sort</MenuTrigger>
        <MenuContent>
          <MenuLabel>Sort by</MenuLabel>
          <MenuItem selected>Name</MenuItem>
          <MenuSeparator />
          <MenuItem onSelect={onSelect}>Date</MenuItem>
        </MenuContent>
      </Menu>,
    );

    await user.click(screen.getByRole('button', { name: 'Sort' }));

    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Name' })).toHaveAttribute(
      'aria-current',
      'true',
    );
    expect(screen.getByRole('menuitem', { name: 'Date' })).not.toHaveAttribute(
      'aria-current',
    );

    await user.click(screen.getByRole('menuitem', { name: 'Date' }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});
