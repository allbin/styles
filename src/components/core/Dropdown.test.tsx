import { describe, expect, it, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import { renderWithProviders } from '@/test/render';
import { Dropdown, OptionsProps, OptionsType } from './Dropdown';

const apple: OptionsType = { id: 'apple', label: 'Apple' };
const orange: OptionsType = { id: 'orange', label: 'Orange' };
const cola: OptionsType = { id: 'cola', label: 'Cola' };
const options: OptionsProps[] = [apple, orange, { category: 'Drinks' }, cola];

describe('Dropdown', () => {
  it('shows its placeholder and opens a list of the options on click', async () => {
    const { user } = renderWithProviders(
      <Dropdown
        id="fruit"
        placeholder="Pick a fruit"
        options={options}
        onValueChange={vi.fn()}
      />,
    );

    const field = screen.getByRole('combobox', { name: 'Pick a fruit' });
    expect(field).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    await user.click(field);

    expect(field).toHaveAttribute('aria-expanded', 'true');
    const listbox = screen.getByRole('listbox');
    // Category headings are shown but are not options.
    expect(within(listbox).getByText('Drinks:')).toBeInTheDocument();
    expect(
      within(listbox)
        .getAllByRole('option')
        .map((o) => o.textContent),
    ).toEqual(['Apple', 'Orange', 'Cola']);
  });

  it('selects an option, closes and shows the choice', async () => {
    const onValueChange = vi.fn();
    const { user } = renderWithProviders(
      <Dropdown
        id="fruit"
        placeholder="Pick a fruit"
        options={options}
        onValueChange={onValueChange}
      />,
    );

    const field = screen.getByRole('combobox');
    await user.click(field);
    await user.click(screen.getByRole('option', { name: 'Orange' }));

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(orange);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(field).toHaveTextContent('Orange');
  });

  it('opens with Enter, picks with the keyboard and closes with Escape', async () => {
    const onValueChange = vi.fn();
    const { user } = renderWithProviders(
      <Dropdown
        id="fruit"
        placeholder="Pick a fruit"
        options={options}
        onValueChange={onValueChange}
      />,
    );

    screen.getByRole('combobox').focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    await user.keyboard('{Enter}');
    screen.getByRole('option', { name: 'Apple' }).focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('option', { name: 'Orange' })).toHaveFocus();
    await user.keyboard('{Enter}');

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(orange);
  });

  it('marks the controlled value as selected', async () => {
    const { user } = renderWithProviders(
      <Dropdown
        id="fruit"
        placeholder="Pick a fruit"
        options={options}
        value={cola}
        onValueChange={vi.fn()}
      />,
    );

    const field = screen.getByRole('combobox');
    expect(field).toHaveTextContent('Cola');

    await user.click(field);
    expect(screen.getByRole('option', { name: 'Cola' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByRole('option', { name: 'Apple' })).toHaveAttribute(
      'aria-selected',
      'false',
    );
  });

  it('skips the callback when the current option is picked again with preventReselect', async () => {
    const onValueChange = vi.fn();
    const { user } = renderWithProviders(
      <Dropdown
        id="fruit"
        placeholder="Pick a fruit"
        options={options}
        preventReselect
        onValueChange={onValueChange}
      />,
    );

    const field = screen.getByRole('combobox');
    await user.click(field);
    await user.click(screen.getByRole('option', { name: 'Apple' }));
    await user.click(field);
    await user.click(screen.getByRole('option', { name: 'Apple' }));

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(apple);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('collects several values and clears them in multi-select mode', async () => {
    const onValueChange = vi.fn();
    const { user } = renderWithProviders(
      <Dropdown
        id="fruit"
        placeholder="Pick fruits"
        options={options}
        multiSelect
        onValueChange={onValueChange}
      />,
    );

    const field = screen.getByRole('combobox');
    await user.click(field);
    await user.click(screen.getByRole('option', { name: 'Apple' }));
    await user.click(screen.getByRole('option', { name: 'Cola' }));

    expect(onValueChange).toHaveBeenLastCalledWith([apple, cola]);
    expect(screen.getByRole('listbox')).toHaveAttribute(
      'aria-multiselectable',
      'true',
    );
    expect(screen.getByText('2 selected')).toBeInTheDocument();
    expect(field).toHaveTextContent('Apple, Cola');

    await user.click(screen.getByRole('option', { name: 'Apple' }));
    expect(onValueChange).toHaveBeenLastCalledWith([cola]);

    await user.click(screen.getByRole('button', { name: 'Clear selection' }));
    expect(onValueChange).toHaveBeenLastCalledWith([]);
    expect(field).toHaveTextContent('Pick fruits');
  });

  it('does not open while disabled', async () => {
    const { user } = renderWithProviders(
      <Dropdown
        id="fruit"
        placeholder="Pick a fruit"
        options={options}
        disabled
        onValueChange={vi.fn()}
      />,
    );

    const field = screen.getByRole('combobox');
    expect(field).toHaveAttribute('aria-disabled', 'true');
    await user.click(field);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('applies dropDownWidth to the whole dropdown', () => {
    renderWithProviders(
      <Dropdown
        id="fruit"
        placeholder="Pick a fruit"
        options={options}
        dropDownWidth="300px"
        onValueChange={vi.fn()}
      />,
    );

    expect(screen.getByRole('combobox').parentElement).toHaveStyle({
      width: '300px',
    });
  });
});
