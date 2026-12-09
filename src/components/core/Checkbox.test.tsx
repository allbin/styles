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

  it('shows an error without leaking it onto the checkbox', () => {
    renderWithProviders(
      <CheckBox id="terms" label="Accept terms" error="Must be accepted" />,
    );

    const checkbox = screen.getByRole('checkbox', { name: 'Accept terms' });
    expect(checkbox).not.toHaveAttribute('error');
    expect(checkbox).toHaveAttribute('aria-invalid', 'true');
    expect(checkbox).toHaveAccessibleDescription('Must be accepted');
    expect(screen.getByRole('alert')).toHaveTextContent('Must be accepted');
  });

  it('is described by its description and the caller', () => {
    renderWithProviders(
      <>
        <CheckBox
          id="news"
          label="Newsletter"
          description="Once a month"
          aria-describedby="extra"
        />
        <p id="extra">Unsubscribe any time</p>
      </>,
    );

    expect(
      screen.getByRole('checkbox', { name: 'Newsletter' }),
    ).toHaveAccessibleDescription('Once a month Unsubscribe any time');
  });

  it("calls the caller's onKeyDown and still toggles from the keyboard", async () => {
    const onKeyDown = vi.fn();
    const { user } = renderWithProviders(
      <CheckBox id="terms" label="Accept terms" onKeyDown={onKeyDown} />,
    );

    const checkbox = screen.getByRole('checkbox', { name: 'Accept terms' });
    checkbox.focus();
    await user.keyboard(' ');

    expect(onKeyDown).toHaveBeenCalledTimes(1);
    expect(checkbox).toBeChecked();
  });

  it('lets the caller cancel the keyboard toggle', async () => {
    const { user } = renderWithProviders(
      <CheckBox
        id="terms"
        label="Accept terms"
        onKeyDown={(event) => event.preventDefault()}
      />,
    );

    const checkbox = screen.getByRole('checkbox', { name: 'Accept terms' });
    checkbox.focus();
    await user.keyboard('{Enter}');

    expect(checkbox).not.toBeChecked();
  });

  it('shows the indeterminate state and checks from it', async () => {
    const onCheckedChange = vi.fn();
    const { user } = renderWithProviders(
      <CheckBox
        id="all"
        label="Select all"
        checked="indeterminate"
        onCheckedChange={onCheckedChange}
      />,
    );

    const checkbox = screen.getByRole('checkbox', { name: 'Select all' });
    expect(checkbox).toBePartiallyChecked();
    expect(checkbox).toHaveAttribute('data-state', 'indeterminate');

    await user.click(checkbox);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it('gives its tooltip an id of its own', async () => {
    const { user } = renderWithProviders(
      <CheckBox id="terms" label="Accept terms" toolTip="Read them first" />,
    );

    await user.hover(screen.getByRole('checkbox', { name: 'Accept terms' }));
    const tooltip = await screen.findByRole('tooltip');

    expect(tooltip).toHaveAttribute('id', 'terms-tooltip');
    expect(document.getElementById('terms')).toHaveRole('checkbox');
  });
});
