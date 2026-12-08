import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import { renderWithProviders } from '@/test/render';
import { Autocomplete, AutocompleteOption } from './Autocomplete';

const options: AutocompleteOption[] = [
  { value: 'apple', label: 'Apple' },
  { value: 'apricot', label: 'Apricot' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry', disabled: true },
];

const optionNames = () =>
  within(screen.getByRole('listbox'))
    .queryAllByRole('option')
    .map((o) => o.textContent);

/** Keeps the value in state, as a real form would. */
const Controlled: React.FC<{
  initialValue?: string;
  freeSolo?: boolean;
  onValueChange?: (value: string) => void;
}> = ({ initialValue, freeSolo, onValueChange }) => {
  const [value, setValue] = React.useState(initialValue);
  return (
    <>
      <Autocomplete
        id="fruit"
        label="Fruit"
        placeholder="Search fruit"
        options={options}
        value={value}
        freeSolo={freeSolo}
        onValueChange={(next) => {
          onValueChange?.(next);
          setValue(next);
        }}
      />
      <button type="button">Elsewhere</button>
    </>
  );
};

describe('Autocomplete', () => {
  it('lists every option when focused', async () => {
    const { user } = renderWithProviders(<Controlled />);

    await user.click(screen.getByRole('combobox', { name: 'Fruit' }));

    expect(optionNames()).toEqual(['Apple', 'Apricot', 'Banana', 'Cherry']);
  });

  it('filters the options as the user types', async () => {
    const onValueChange = vi.fn();
    const { user } = renderWithProviders(
      <Controlled onValueChange={onValueChange} />,
    );

    const input = screen.getByRole('combobox', { name: 'Fruit' });
    await user.type(input, 'Ap');
    expect(optionNames()).toEqual(['Apple', 'Apricot']);

    await user.clear(input);
    await user.type(input, 'xyz');
    expect(optionNames()).toEqual([]);
    expect(screen.getByRole('listbox')).toHaveTextContent(
      'Inga resultat hittade',
    );
    // Typing only searches; the value changes when an option is picked.
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('picks a clicked option and shows its label', async () => {
    const onValueChange = vi.fn();
    const { user } = renderWithProviders(
      <Controlled onValueChange={onValueChange} />,
    );

    const input = screen.getByRole('combobox', { name: 'Fruit' });
    await user.type(input, 'ban');
    await user.click(screen.getByRole('option', { name: 'Banana' }));

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('banana');
    expect(input).toHaveValue('Banana');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('moves through the enabled options with the keyboard', async () => {
    const onValueChange = vi.fn();
    const { user } = renderWithProviders(
      <Controlled onValueChange={onValueChange} />,
    );

    const input = screen.getByRole('combobox', { name: 'Fruit' });
    await user.click(input);

    await user.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute('aria-activedescendant', 'fruit-option-0');

    // Cherry is disabled, so End stops on Banana.
    await user.keyboard('{End}');
    expect(input).toHaveAttribute('aria-activedescendant', 'fruit-option-2');
    await user.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute('aria-activedescendant', 'fruit-option-2');

    await user.keyboard('{Enter}');
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('banana');
  });

  it('ignores clicks on a disabled option', async () => {
    const onValueChange = vi.fn();
    const { user } = renderWithProviders(
      <Controlled onValueChange={onValueChange} />,
    );

    await user.click(screen.getByRole('combobox', { name: 'Fruit' }));
    const cherry = screen.getByRole('option', { name: 'Cherry' });
    expect(cherry).toHaveAttribute('aria-disabled', 'true');

    await user.click(cherry);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('puts the selected label back when a search is abandoned', async () => {
    const onValueChange = vi.fn();
    const { user } = renderWithProviders(
      <Controlled initialValue="apple" onValueChange={onValueChange} />,
    );

    const input = screen.getByRole('combobox', { name: 'Fruit' });
    expect(input).toHaveValue('Apple');

    await user.clear(input);
    await user.type(input, 'xyz');
    await user.keyboard('{Escape}');

    expect(input).toHaveValue('Apple');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('keeps typed text as the value in free solo mode', async () => {
    const onValueChange = vi.fn();
    const { user } = renderWithProviders(
      <Controlled freeSolo onValueChange={onValueChange} />,
    );

    const input = screen.getByRole('combobox', { name: 'Fruit' });
    await user.type(input, 'Durian');
    await user.tab();

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('Durian');
    expect(input).toHaveValue('Durian');
  });

  it('treats the exact label of an option as picking it in free solo mode', async () => {
    const onValueChange = vi.fn();
    const { user } = renderWithProviders(
      <Controlled freeSolo onValueChange={onValueChange} />,
    );

    await user.type(screen.getByRole('combobox', { name: 'Fruit' }), 'Apple');
    await user.tab();

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('apple');
  });
});
