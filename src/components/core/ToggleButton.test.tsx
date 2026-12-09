import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/render';
import ToggleButton from './ToggleButton';
import ToggleButtonGroup from './ToggleButtonGroup';

describe('ToggleButton', () => {
  it('is a non-submitting button that reports its pressed state', async () => {
    const onToggle = vi.fn();
    const { user, rerender } = renderWithProviders(
      <ToggleButton id="bus" value={false} onToggle={onToggle}>
        Bus
      </ToggleButton>,
    );

    const button = screen.getByRole('button', { name: 'Bus' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveAttribute('aria-pressed', 'false');

    await user.click(button);
    expect(onToggle).toHaveBeenCalledTimes(1);

    rerender(
      <ToggleButton id="bus" value onToggle={onToggle}>
        Bus
      </ToggleButton>,
    );
    expect(screen.getByRole('button', { name: 'Bus' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('is natively disabled', async () => {
    const onToggle = vi.fn();
    const { user } = renderWithProviders(
      <ToggleButton id="bus" value={false} onToggle={onToggle} disabled>
        Bus
      </ToggleButton>,
    );

    const button = screen.getByRole('button', { name: 'Bus' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-disabled', 'true');

    await user.click(button);
    expect(onToggle).not.toHaveBeenCalled();
  });
});

describe('ToggleButtonGroup', () => {
  const options = [
    { value: 'left', label: 'Left' },
    { value: 'center', icon: <svg />, tooltip: 'Align center' },
  ];

  it('is a named group of pressed/unpressed buttons', async () => {
    const onChange = vi.fn();
    const { user } = renderWithProviders(
      <ToggleButtonGroup
        id="align"
        aria-label="Alignment"
        options={options}
        value="left"
        onChange={onChange}
      />,
    );

    expect(
      screen.getByRole('group', { name: 'Alignment' }),
    ).toBeInTheDocument();

    const left = screen.getByRole('button', { name: 'Left' });
    const center = screen.getByRole('button', { name: 'Align center' });
    expect(left).toHaveAttribute('type', 'button');
    expect(center).toHaveAttribute('type', 'button');
    expect(left).toHaveAttribute('aria-pressed', 'true');
    expect(center).toHaveAttribute('aria-pressed', 'false');

    await user.click(center);
    expect(onChange).toHaveBeenCalledWith('center');
  });

  it('does not use its id as the group name', () => {
    renderWithProviders(
      <ToggleButtonGroup
        id="align"
        options={options}
        value="left"
        onChange={() => {}}
      />,
    );

    expect(screen.getByRole('group')).not.toHaveAttribute('aria-label');
  });

  it('shows a spinner on the pending option and disables every option while loading', async () => {
    const onChange = vi.fn();
    const { user } = renderWithProviders(
      <ToggleButtonGroup
        id="align"
        aria-label="Alignment"
        options={[
          { value: 'left', label: 'Left', icon: <svg data-testid="left" /> },
          {
            value: 'center',
            label: 'Center',
            icon: <svg data-testid="center" />,
          },
        ]}
        value="left"
        loadingValue="center"
        onChange={onChange}
      />,
    );

    const left = screen.getByRole('button', { name: 'Left' });
    const center = screen.getByRole('button', { name: /Center/ });
    expect(left).toBeDisabled();
    expect(center).toBeDisabled();
    expect(center).toHaveAttribute('aria-busy', 'true');
    expect(left).not.toHaveAttribute('aria-busy');
    expect(center).toContainElement(screen.getByRole('status'));
    // The spinner takes the pending option's icon's place.
    expect(screen.queryByTestId('center')).not.toBeInTheDocument();
    expect(screen.getByTestId('left')).toBeInTheDocument();
    // The selection is still reported while the change is pending.
    expect(left).toHaveAttribute('aria-pressed', 'true');

    await user.click(left);
    await user.click(center);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("applies an option's labelClassName to its label", () => {
    renderWithProviders(
      <ToggleButtonGroup
        id="align"
        aria-label="Alignment"
        options={[
          { value: 'left', label: 'Left', labelClassName: 'sr-only' },
          { value: 'right', label: 'Right' },
        ]}
        value="left"
        onChange={() => {}}
      />,
    );

    expect(screen.getByText('Left')).toHaveClass('sr-only');
    expect(screen.getByText('Right')).not.toHaveClass('sr-only');
    // A visually hidden label still names the option.
    expect(screen.getByRole('button', { name: 'Left' })).toBeInTheDocument();
  });

  it('renders one tooltip for the whole group', () => {
    renderWithProviders(
      <ToggleButtonGroup
        id="align"
        aria-label="Alignment"
        options={options}
        value="left"
        onChange={() => {}}
      />,
    );

    screen.getAllByRole('button').forEach((button) => {
      expect(button).toHaveAttribute('data-tooltip-id', 'align');
    });
    expect(
      screen.getByRole('button', { name: 'Align center' }),
    ).toHaveAttribute('data-tooltip-content', 'Align center');
  });
});
