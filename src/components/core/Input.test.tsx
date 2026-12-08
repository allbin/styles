import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/render';
import Input from './Input';

describe('Input', () => {
  it('is labelled by its label and reports typing', async () => {
    const onChange = vi.fn();
    const { user } = renderWithProviders(
      <Input id="name" label="Name" onChange={onChange} />,
    );

    const input = screen.getByLabelText('Name');
    await user.type(input, 'Ada');

    expect(input).toHaveValue('Ada');
    expect(onChange).toHaveBeenCalledTimes(3);
    expect(onChange.mock.lastCall?.[0].target.value).toBe('Ada');
  });

  it('marks a required field for assistive technology', () => {
    renderWithProviders(<Input id="email" label="Email" required />);

    const input = screen.getByRole('textbox', { name: /Email/ });
    expect(input).toBeRequired();
    expect(input).toHaveAttribute('aria-required', 'true');
    expect(screen.getByText('(obligatoriskt fält)')).toHaveClass('sr-only');
  });

  it('announces an error and links it to the field instead of the helper text', () => {
    renderWithProviders(
      <Input
        id="age"
        label="Age"
        error="Too young"
        helperText="In whole years"
      />,
    );

    const input = screen.getByLabelText('Age');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Too young');
    expect(input).toHaveAccessibleDescription('Too young');
    expect(screen.queryByText('In whole years')).not.toBeInTheDocument();
  });

  it('describes the field with its helper text when there is no error', () => {
    renderWithProviders(
      <Input id="age" label="Age" helperText="In whole years" />,
    );

    const input = screen.getByLabelText('Age');
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(input).toHaveAccessibleDescription('In whole years');
  });

  it('renders a textarea for the multiline type', () => {
    renderWithProviders(<Input id="notes" label="Notes" type="multiline" />);

    expect(screen.getByLabelText('Notes').tagName).toBe('TEXTAREA');
  });
});
