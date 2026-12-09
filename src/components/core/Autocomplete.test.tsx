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

// The tests render in Swedish (see src/test/render.tsx).
const NO_RESULTS = 'Inga resultat hittades';
const CLEAR = 'Rensa val';

const optionNames = () =>
  within(screen.getByRole('listbox'))
    .queryAllByRole('option')
    .map((o) => o.textContent);

/** Keeps the value in state, as a real form would. */
const Controlled: React.FC<{
  initialValue?: string;
  freeSolo?: boolean;
  clearable?: boolean;
  maxVisibleOptions?: number;
  items?: AutocompleteOption[];
  onValueChange?: (value: string) => void;
  onSearchChange?: (search: string) => void;
}> = ({
  initialValue,
  freeSolo,
  clearable,
  maxVisibleOptions,
  items = options,
  onValueChange,
  onSearchChange,
}) => {
  const [value, setValue] = React.useState(initialValue);
  return (
    <>
      <Autocomplete
        id="fruit"
        label="Fruit"
        placeholder="Search fruit"
        options={items}
        value={value}
        freeSolo={freeSolo}
        clearable={clearable}
        maxVisibleOptions={maxVisibleOptions}
        onSearchChange={onSearchChange}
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
    // A listbox may only hold options, so the message sits next to it.
    const listbox = screen.getByRole('listbox');
    expect(listbox).toBeEmptyDOMElement();
    expect(listbox.parentElement).toHaveTextContent(NO_RESULTS);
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

  it('reopens on click after an option was picked', async () => {
    const { user } = renderWithProviders(<Controlled />);

    const input = screen.getByRole('combobox', { name: 'Fruit' });
    await user.type(input, 'ban');
    await user.click(screen.getByRole('option', { name: 'Banana' }));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(input).toHaveFocus();

    await user.click(input);
    expect(optionNames()).toEqual(['Apple', 'Apricot', 'Banana', 'Cherry']);
    expect(screen.getByRole('option', { name: 'Banana' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('keeps the selected label when the option drops out of searched options', async () => {
    /** Narrows the options on every keystroke, as a server search would. */
    const Searched: React.FC = () => {
      const [value, setValue] = React.useState('');
      const [search, setSearch] = React.useState('');
      return (
        <Autocomplete
          id="fruit"
          label="Fruit"
          placeholder="Search fruit"
          options={options.filter((op) =>
            op.label.toLowerCase().includes(search.toLowerCase()),
          )}
          value={value}
          onValueChange={setValue}
          onSearchChange={setSearch}
        />
      );
    };
    const { user } = renderWithProviders(<Searched />);

    const input = screen.getByRole('combobox', { name: 'Fruit' });
    await user.type(input, 'ban');
    await user.click(screen.getByRole('option', { name: 'Banana' }));
    expect(input).toHaveValue('Banana');

    await user.clear(input);
    await user.type(input, 'ap');
    expect(optionNames()).toEqual(['Apple', 'Apricot']);
    await user.keyboard('{Escape}');

    expect(input).toHaveValue('Banana');

    // Reopening asks the server for the unfiltered list again instead of
    // showing the results of the abandoned "ap" search under "Banana".
    await user.keyboard('{ArrowDown}');
    expect(optionNames()).toEqual(['Apple', 'Apricot', 'Banana', 'Cherry']);
  });

  it('uses optionsContainerHeight as the height of the list', async () => {
    const { user } = renderWithProviders(
      <Autocomplete
        id="fruit"
        label="Fruit"
        placeholder="Search fruit"
        options={options}
        optionsContainerHeight={120}
        onValueChange={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('combobox', { name: 'Fruit' }));
    expect(screen.getByRole('listbox').parentElement).toHaveStyle({
      height: '120px',
      maxHeight: '120px',
    });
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

  it('does not commit an abandoned search when tabbing out in free solo mode', async () => {
    const onValueChange = vi.fn();
    const { user } = renderWithProviders(
      <Controlled freeSolo onValueChange={onValueChange} />,
    );

    const input = screen.getByRole('combobox', { name: 'Fruit' });
    await user.type(input, 'Dur');
    await user.keyboard('{Escape}');
    expect(input).toHaveValue('');
    await user.tab();

    expect(onValueChange).not.toHaveBeenCalled();
    expect(input).toHaveValue('');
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

  it('ignores case and diacritics and matches words in any order', async () => {
    const places: AutocompleteOption[] = [
      { value: 'sodra', label: 'Södra Hamnen' },
      { value: 'norra', label: 'Norra Hamnen' },
    ];
    const { user } = renderWithProviders(<Controlled items={places} />);

    const input = screen.getByRole('combobox', { name: 'Fruit' });
    await user.type(input, 'hamn sod');
    expect(optionNames()).toEqual(['Södra Hamnen']);
  });

  describe('maxVisibleOptions', () => {
    const SHOWING = (count: number, total: number) =>
      new RegExp(
        `Showing ${count} of ${total} matches|Visar ${count} av ${total} träffar`,
      );

    it('renders at most that many options with a note outside the listbox', async () => {
      const { user } = renderWithProviders(
        <Controlled maxVisibleOptions={2} />,
      );

      await user.click(screen.getByRole('combobox', { name: 'Fruit' }));

      expect(optionNames()).toEqual(['Apple', 'Apricot']);
      const note = screen.getByRole('status');
      expect(note).toHaveTextContent(SHOWING(2, 4));
      expect(screen.getByRole('listbox')).not.toContainElement(note);
    });

    it('drops the note once the matches fit', async () => {
      const { user } = renderWithProviders(
        <Controlled maxVisibleOptions={2} />,
      );

      await user.type(screen.getByRole('combobox', { name: 'Fruit' }), 'ban');

      expect(optionNames()).toEqual(['Banana']);
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    it('gives each option its place in the whole set of matches', async () => {
      const { user } = renderWithProviders(
        <Controlled maxVisibleOptions={2} />,
      );

      await user.click(screen.getByRole('combobox', { name: 'Fruit' }));

      const [first, second] = screen.getAllByRole('option');
      expect(first).toHaveAttribute('aria-setsize', '4');
      expect(first).toHaveAttribute('aria-posinset', '1');
      expect(second).toHaveAttribute('aria-posinset', '2');
    });

    it('moves the keyboard only through the rendered options', async () => {
      const onValueChange = vi.fn();
      const { user } = renderWithProviders(
        <Controlled maxVisibleOptions={2} onValueChange={onValueChange} />,
      );

      const input = screen.getByRole('combobox', { name: 'Fruit' });
      await user.click(input);
      await user.keyboard('{End}');
      expect(input).toHaveAttribute('aria-activedescendant', 'fruit-option-1');
      await user.keyboard('{ArrowDown}');
      expect(input).toHaveAttribute('aria-activedescendant', 'fruit-option-1');

      await user.keyboard('{Enter}');
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith('apricot');
    });

    it('keeps the selected option in view when it would be cut off', async () => {
      const { user } = renderWithProviders(
        <Controlled maxVisibleOptions={2} initialValue="banana" />,
      );

      const input = screen.getByRole('combobox', { name: 'Fruit' });
      await user.click(input);

      expect(optionNames()).toEqual(['Banana', 'Apple']);
      expect(input).toHaveAttribute('aria-activedescendant', 'fruit-option-0');
    });
  });

  describe('clearable', () => {
    it('shows the clear button only while there is a value', async () => {
      const { user } = renderWithProviders(<Controlled clearable />);

      expect(
        screen.queryByRole('button', { name: CLEAR }),
      ).not.toBeInTheDocument();

      await user.click(screen.getByRole('combobox', { name: 'Fruit' }));
      await user.click(screen.getByRole('option', { name: 'Banana' }));

      expect(screen.getByRole('button', { name: CLEAR })).toBeInTheDocument();
    });

    it('empties the value and the field and keeps focus in the field', async () => {
      const onValueChange = vi.fn();
      const onSearchChange = vi.fn();
      const { user } = renderWithProviders(
        <Controlled
          clearable
          initialValue="apple"
          onValueChange={onValueChange}
          onSearchChange={onSearchChange}
        />,
      );

      const input = screen.getByRole('combobox', { name: 'Fruit' });
      expect(input).toHaveValue('Apple');

      await user.click(screen.getByRole('button', { name: CLEAR }));

      expect(onValueChange).toHaveBeenCalledExactlyOnceWith('');
      expect(onSearchChange).toHaveBeenCalledExactlyOnceWith('');
      expect(input).toHaveValue('');
      expect(input).toHaveFocus();
      expect(optionNames()).toEqual(['Apple', 'Apricot', 'Banana', 'Cherry']);
      expect(
        screen.queryByRole('button', { name: CLEAR }),
      ).not.toBeInTheDocument();
    });

    it('clears from the keyboard and moves focus back to the field', async () => {
      const onValueChange = vi.fn();
      const { user } = renderWithProviders(
        <Controlled
          clearable
          initialValue="apple"
          onValueChange={onValueChange}
        />,
      );

      const input = screen.getByRole('combobox', { name: 'Fruit' });
      await user.tab();
      expect(input).toHaveFocus();
      await user.tab();
      expect(screen.getByRole('button', { name: CLEAR })).toHaveFocus();

      await user.keyboard('{Enter}');

      expect(onValueChange).toHaveBeenCalledExactlyOnceWith('');
      expect(input).toHaveValue('');
      expect(input).toHaveFocus();
    });

    it('shows no clear button while disabled', () => {
      renderWithProviders(
        <Autocomplete
          id="fruit"
          label="Fruit"
          placeholder="Search fruit"
          options={options}
          value="apple"
          clearable
          disabled
          onValueChange={vi.fn()}
        />,
      );

      expect(
        screen.queryByRole('button', { name: CLEAR }),
      ).not.toBeInTheDocument();
    });
  });
});
