import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/render';
import PositionPad from './PositionPad';

describe('PositionPad', () => {
  it('renders named, non-submitting buttons in a labelled group', () => {
    renderWithProviders(
      <PositionPad label="Legend" selected="top" onSelect={vi.fn()} />,
    );

    const group = screen.getByRole('group', { name: 'Legend' });
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(9);
    buttons.forEach((button) => {
      expect(group).toContainElement(button);
      expect(button).toHaveAttribute('type', 'button');
      expect(button).toHaveAccessibleName();
    });
  });

  it('marks the selected position as pressed', async () => {
    const onSelect = vi.fn();
    const { user } = renderWithProviders(
      <PositionPad
        label="Legend"
        selected="top"
        onSelect={onSelect}
        selectable={['top', 'bottom']}
      />,
    );

    const pressed = screen.getAllByRole('button', { pressed: true });
    expect(pressed).toHaveLength(1);
    expect(screen.getAllByRole('button', { pressed: false })).toHaveLength(1);

    await user.click(screen.getAllByRole('button', { pressed: false })[0]);
    expect(onSelect).toHaveBeenCalledWith('bottom');
  });

  it('shows a compact 2x2 pad when only the four corners are selectable', async () => {
    const onSelect = vi.fn();
    const { user } = renderWithProviders(
      <PositionPad
        label="Legend"
        selected="top-left"
        onSelect={onSelect}
        selectable={['bottom-right', 'top-left', 'bottom-left', 'top-right']}
      />,
    );

    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(4);
    // In reading order, with no hidden placeholders for the other positions.
    expect(buttons.map((button) => button.ariaLabel)).toEqual([
      'Uppe till vänster',
      'Uppe till höger',
      'Nere till vänster',
      'Nere till höger',
    ]);
    expect(document.querySelectorAll('button')).toHaveLength(4);
    buttons.forEach((button) => expect(button).toBeEnabled());
    expect(buttons[0]).toHaveAttribute('aria-pressed', 'true');

    await user.click(buttons[3]);
    expect(onSelect).toHaveBeenCalledWith('bottom-right');
  });

  it('keeps the 3x3 pad when more than the corners are selectable', () => {
    renderWithProviders(
      <PositionPad
        label="Legend"
        selected={undefined}
        onSelect={vi.fn()}
        selectable={[
          'top-left',
          'top-right',
          'center',
          'bottom-left',
          'bottom-right',
        ]}
      />,
    );

    expect(screen.getAllByRole('button')).toHaveLength(5);
    expect(document.querySelectorAll('button')).toHaveLength(9);
  });
});
