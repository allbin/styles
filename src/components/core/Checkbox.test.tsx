import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/render';
import CheckBox from './Checkbox';

describe('CheckBox', () => {
  it('toggles when its label is clicked', async () => {
    const { user } = renderWithProviders(
      <CheckBox id="terms" label="Accept terms" />,
    );

    const checkbox = screen.getByRole('checkbox', { name: 'Accept terms' });
    expect(checkbox).not.toBeChecked();

    await user.click(screen.getByText('Accept terms'));
    expect(checkbox).toBeChecked();
  });

  it('toggles from the keyboard with Space and Enter', async () => {
    const { user } = renderWithProviders(
      <CheckBox id="terms" label="Accept terms" />,
    );

    const checkbox = screen.getByRole('checkbox', { name: 'Accept terms' });
    checkbox.focus();

    await user.keyboard(' ');
    expect(checkbox).toBeChecked();
    await user.keyboard(' ');
    expect(checkbox).not.toBeChecked();
    await user.keyboard('{Enter}');
    expect(checkbox).toBeChecked();
  });

  it('reports the new state of a controlled checkbox', async () => {
    const onCheckedChange = vi.fn();
    const Controlled = () => {
      const [checked, setChecked] = React.useState(false);
      return (
        <CheckBox
          id="terms"
          label="Accept terms"
          checked={checked}
          onCheckedChange={(value) => {
            onCheckedChange(value);
            setChecked(value === true);
          }}
        />
      );
    };
    const { user } = renderWithProviders(<Controlled />);

    const checkbox = screen.getByRole('checkbox', { name: 'Accept terms' });
    await user.click(checkbox);
    checkbox.focus();
    await user.keyboard(' ');

    expect(onCheckedChange.mock.calls).toEqual([[true], [false]]);
    expect(checkbox).not.toBeChecked();
  });

  it('cannot be toggled while disabled', async () => {
    const onCheckedChange = vi.fn();
    const { user } = renderWithProviders(
      <CheckBox
        id="terms"
        label="Accept terms"
        disabled
        onCheckedChange={onCheckedChange}
      />,
    );

    const checkbox = screen.getByRole('checkbox', { name: 'Accept terms' });
    await user.click(checkbox);
    checkbox.focus();
    await user.keyboard(' ');

    expect(checkbox).not.toBeChecked();
    expect(onCheckedChange).not.toHaveBeenCalled();
  });
});
