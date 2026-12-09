import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import { renderWithProviders } from '@/test/render';
import {
  Dropdown,
  DropdownHandle,
  OptionsProps,
  OptionsType,
} from './Dropdown';

const apple: OptionsType = { id: 'apple', label: 'Apple' };
const orange: OptionsType = { id: 'orange', label: 'Orange' };
const cola: OptionsType = { id: 'cola', label: 'Cola' };
const options: OptionsProps[] = [apple, orange, { category: 'Drinks' }, cola];

const kiwi: OptionsType = { id: 'kiwi', label: 'Kiwi', disabled: true };
const withDisabled: OptionsProps[] = [apple, kiwi, orange];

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
    // Opened with the pointer, focus stays on the field.
    expect(field).toHaveFocus();
  });

  it('selects an option, closes, shows the choice and keeps focus on the field', async () => {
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
    expect(field).toHaveFocus();
  });

  it('opens with Enter, moves focus into the list and picks with the keyboard', async () => {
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
    await user.tab();
    expect(field).toHaveFocus();

    await user.keyboard('{Enter}');
    // Nothing is selected, so the first option takes focus.
    expect(screen.getByRole('option', { name: 'Apple' })).toHaveFocus();

    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('option', { name: 'Orange' })).toHaveFocus();
    // The category heading is skipped.
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('option', { name: 'Cola' })).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    await user.keyboard('{Enter}');

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(orange);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(field).toHaveFocus();
  });

  it('opens with the arrow keys and focuses the selected option', async () => {
    const { user } = renderWithProviders(
      <Dropdown
        id="fruit"
        placeholder="Pick a fruit"
        options={options}
        value={orange}
        onValueChange={vi.fn()}
      />,
    );

    await user.tab();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('option', { name: 'Orange' })).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    await user.keyboard('{ArrowUp}');
    expect(screen.getByRole('option', { name: 'Orange' })).toHaveFocus();
  });

  it('returns focus to the field when closed with Escape', async () => {
    const { user } = renderWithProviders(
      <Dropdown
        id="fruit"
        placeholder="Pick a fruit"
        options={options}
        onValueChange={vi.fn()}
      />,
    );

    await user.tab();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('option', { name: 'Apple' })).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveFocus();
  });

  it('lets Tab leave the open list instead of stepping through the options', async () => {
    const { user } = renderWithProviders(
      <>
        <Dropdown
          id="fruit"
          placeholder="Pick a fruit"
          options={options}
          onValueChange={vi.fn()}
        />
        <button type="button">Next</button>
      </>,
    );

    await user.tab();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('option', { name: 'Apple' })).toHaveFocus();

    await user.tab();
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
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

  it('follows the value prop, including when the parent clears it', () => {
    const { rerender } = renderWithProviders(
      <Dropdown
        id="fruit"
        placeholder="Pick a fruit"
        options={options}
        value={apple}
        onValueChange={vi.fn()}
      />,
    );

    const field = screen.getByRole('combobox');
    expect(field).toHaveTextContent('Apple');

    rerender(
      <Dropdown
        id="fruit"
        placeholder="Pick a fruit"
        options={options}
        value={cola}
        onValueChange={vi.fn()}
      />,
    );
    expect(field).toHaveTextContent('Cola');

    rerender(
      <Dropdown
        id="fruit"
        placeholder="Pick a fruit"
        options={options}
        value={undefined}
        onValueChange={vi.fn()}
      />,
    );
    expect(field).toHaveTextContent('Pick a fruit');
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

  it('keeps the option when it is picked again in single-select', async () => {
    const onValueChange = vi.fn();
    const { user } = renderWithProviders(
      <Dropdown
        id="fruit"
        placeholder="Pick a fruit"
        options={options}
        value={apple}
        onValueChange={onValueChange}
      />,
    );

    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByRole('option', { name: 'Apple' }));

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(apple);
    expect(screen.getByRole('combobox')).toHaveTextContent('Apple');
  });

  it('does not select a disabled option', async () => {
    const onValueChange = vi.fn();
    const { user } = renderWithProviders(
      <Dropdown
        id="fruit"
        placeholder="Pick a fruit"
        options={withDisabled}
        onValueChange={onValueChange}
      />,
    );

    await user.click(screen.getByRole('combobox'));
    const disabledOption = screen.getByRole('option', { name: 'Kiwi' });
    expect(disabledOption).toHaveAttribute('aria-disabled', 'true');

    await user.click(disabledOption);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    await user.keyboard('{Enter}');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('skips disabled options when moving with the keyboard', async () => {
    const onValueChange = vi.fn();
    const { user } = renderWithProviders(
      <Dropdown
        id="fruit"
        placeholder="Pick a fruit"
        options={[kiwi, apple, orange]}
        onValueChange={onValueChange}
      />,
    );

    await user.tab();
    await user.keyboard('{Enter}');
    // The disabled first option does not take focus on open.
    expect(screen.getByRole('option', { name: 'Apple' })).toHaveFocus();

    await user.keyboard('{ArrowUp}');
    expect(screen.getByRole('option', { name: 'Apple' })).toHaveFocus();

    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('option', { name: 'Orange' })).toHaveFocus();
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
    expect(screen.getByText(/^2 (selected|valda)$/)).toBeInTheDocument();
    expect(field).toHaveTextContent('Apple, Cola');

    await user.click(screen.getByRole('option', { name: 'Apple' }));
    expect(onValueChange).toHaveBeenLastCalledWith([cola]);

    await user.click(screen.getByRole('button', { name: 'Rensa val' }));
    expect(onValueChange).toHaveBeenLastCalledWith([]);
    expect(field).toHaveTextContent('Pick fruits');
  });

  it('lists element labels in the multi-select field', async () => {
    const boldApple: OptionsType = { id: 'apple', label: <b>Apple</b> };
    const boldCola: OptionsType = { id: 'cola', label: <b>Cola</b> };
    renderWithProviders(
      <Dropdown
        id="fruit"
        placeholder="Pick fruits"
        options={[boldApple, boldCola]}
        multiSelect
        value={[boldApple, boldCola]}
        onValueChange={vi.fn()}
      />,
    );

    const field = screen.getByRole('combobox');
    expect(field).toHaveTextContent('Apple, Cola');
    expect(field).not.toHaveTextContent('[object Object]');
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

  it('closes when the user clicks outside, leaving focus where they clicked', async () => {
    const { user } = renderWithProviders(
      <>
        <button type="button">Outside</button>
        <Dropdown
          id="fruit"
          placeholder="Pick a fruit"
          options={options}
          onValueChange={vi.fn()}
        />
      </>,
    );

    await user.click(screen.getByRole('combobox'));
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    const outside = screen.getByRole('button', { name: 'Outside' });
    await user.click(outside);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(outside).toHaveFocus();
  });

  it('closes when the field is clicked again', async () => {
    const { user } = renderWithProviders(
      <>
        <button type="button">Outside</button>
        <Dropdown
          id="fruit"
          placeholder="Pick a fruit"
          options={options}
          onValueChange={vi.fn()}
        />
      </>,
    );

    const field = screen.getByRole('combobox');
    await user.click(field);
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    await user.click(field);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Outside' }));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('closes on Escape from a focused option after several open/close cycles', async () => {
    const { user } = renderWithProviders(
      <Dropdown
        id="fruit"
        placeholder="Pick a fruit"
        options={options}
        value={apple}
        onValueChange={vi.fn()}
      />,
    );

    const field = screen.getByRole('combobox');
    await user.tab();

    for (let i = 0; i < 3; i += 1) {
      await user.keyboard('{Enter}');
      expect(screen.getByRole('option', { name: 'Apple' })).toHaveFocus();

      await user.keyboard('{Escape}');
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      expect(field).toHaveTextContent('Apple');
      expect(field).toHaveFocus();
    }
  });

  it('opens through the ref handle with the selected option focused', () => {
    const Harness: React.FC = () => {
      const ref = React.useRef<DropdownHandle>(null);
      React.useEffect(() => {
        ref.current?.open();
      }, []);
      return (
        <Dropdown
          ref={ref}
          id="fruit"
          placeholder="Pick a fruit"
          options={options}
          value={cola}
          onValueChange={vi.fn()}
        />
      );
    };
    renderWithProviders(<Harness />);

    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Cola' })).toHaveFocus();
  });

  it('points the error tooltip at its own id', () => {
    renderWithProviders(
      <Dropdown
        id="fruit"
        placeholder="Pick a fruit"
        options={options}
        error
        errorMessage="Pick something else"
        onValueChange={vi.fn()}
      />,
    );

    const field = screen.getByRole('combobox');
    expect(field).toHaveAttribute('data-tooltip-id', 'fruit-tooltip');
    expect(field).toHaveAttribute(
      'data-tooltip-content',
      'Pick something else',
    );
    expect(document.querySelectorAll('#fruit')).toHaveLength(1);
  });

  it('applies className to the field only', async () => {
    const { user } = renderWithProviders(
      <Dropdown
        id="fruit"
        placeholder="Pick a fruit"
        options={options}
        className="mt-7"
        onValueChange={vi.fn()}
      />,
    );

    const field = screen.getByRole('combobox');
    expect(field).toHaveClass('mt-7');
    await user.click(field);
    expect(document.querySelectorAll('.mt-7')).toHaveLength(1);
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

  it('shows an option icon before the label in the list and the field', async () => {
    const withIcons: OptionsProps[] = [
      { ...apple, icon: <svg data-testid="apple-icon" /> },
      orange,
    ];
    const { user } = renderWithProviders(
      <Dropdown
        id="fruit"
        placeholder="Pick a fruit"
        options={withIcons}
        onValueChange={vi.fn()}
      />,
    );

    const field = screen.getByRole('combobox');
    await user.click(field);
    const option = screen.getByRole('option', { name: 'Apple' });
    expect(within(option).getByTestId('apple-icon')).toBeInTheDocument();

    await user.click(option);
    const fieldIcon = within(field).getByTestId('apple-icon');
    expect(fieldIcon.parentElement).toHaveAttribute('aria-hidden', 'true');
    expect(field).toHaveTextContent('Apple');
  });

  describe('errorDisplay="inline"', () => {
    it('shows the error below the field, linked to it, instead of a tooltip', () => {
      renderWithProviders(
        <Dropdown
          id="fruit"
          placeholder="Pick a fruit"
          options={options}
          error
          errorMessage="Pick something else"
          errorDisplay="inline"
          helperText="Any fruit will do"
          aria-describedby="external-hint"
          onValueChange={vi.fn()}
        />,
      );

      const field = screen.getByRole('combobox');
      const alert = screen.getByRole('alert');
      expect(alert.tagName).toBe('P');
      expect(alert).toHaveAttribute('id', 'fruit-error');
      expect(alert).toHaveTextContent('Pick something else');
      expect(field).toHaveAttribute(
        'aria-describedby',
        'fruit-error external-hint',
      );
      expect(field).toHaveAttribute('aria-invalid', 'true');
      expect(field).not.toHaveAttribute('data-tooltip-id');
      // The error takes the helper text's place.
      expect(screen.queryByText('Any fruit will do')).not.toBeInTheDocument();
    });

    it('shows nothing extra without an error', () => {
      renderWithProviders(
        <Dropdown
          id="fruit"
          placeholder="Pick a fruit"
          options={options}
          errorMessage="Pick something else"
          errorDisplay="inline"
          onValueChange={vi.fn()}
        />,
      );

      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
      expect(screen.getByRole('combobox')).not.toHaveAttribute(
        'aria-describedby',
      );
    });
  });

  describe('clearable', () => {
    const CLEAR = /Clear selection|Rensa val/;

    // Regression for HALLKOLL-PWA-5: clearing must emit null, never undefined.
    it('clears to null when the selected option is picked again', async () => {
      const onValueChange = vi.fn();
      const { user } = renderWithProviders(
        <Dropdown
          id="fruit"
          placeholder="Pick a fruit"
          options={options}
          value={apple}
          clearable
          onValueChange={onValueChange}
        />,
      );

      const field = screen.getByRole('combobox');
      await user.click(field);
      await user.click(screen.getByRole('option', { name: 'Apple' }));

      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(null);
      expect(onValueChange.mock.calls[0][0]).toBeNull();
      expect(field).toHaveTextContent('Pick a fruit');
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    it('still emits the picked option when another one is chosen', async () => {
      const onValueChange = vi.fn();
      const { user } = renderWithProviders(
        <Dropdown
          id="fruit"
          placeholder="Pick a fruit"
          options={options}
          value={apple}
          clearable
          onValueChange={onValueChange}
        />,
      );

      await user.click(screen.getByRole('combobox'));
      await user.click(screen.getByRole('option', { name: 'Orange' }));

      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(orange);
    });

    it('clears with the clear button and keeps focus on the field', async () => {
      const onValueChange = vi.fn();
      const { user } = renderWithProviders(
        <Dropdown
          id="fruit"
          placeholder="Pick a fruit"
          options={options}
          clearable
          onValueChange={onValueChange}
        />,
      );

      const field = screen.getByRole('combobox');
      expect(
        screen.queryByRole('button', { name: CLEAR }),
      ).not.toBeInTheDocument();

      await user.click(field);
      await user.click(screen.getByRole('option', { name: 'Cola' }));
      const clear = screen.getByRole('button', { name: CLEAR });
      // A combobox may not contain another control.
      expect(field).not.toContainElement(clear);

      await user.click(clear);

      expect(onValueChange).toHaveBeenLastCalledWith(null);
      expect(field).toHaveTextContent('Pick a fruit');
      expect(field).toHaveFocus();
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      expect(
        screen.queryByRole('button', { name: CLEAR }),
      ).not.toBeInTheDocument();
    });

    it('clears from the keyboard', async () => {
      const onValueChange = vi.fn();
      const { user } = renderWithProviders(
        <Dropdown
          id="fruit"
          placeholder="Pick a fruit"
          options={options}
          value={apple}
          clearable
          onValueChange={onValueChange}
        />,
      );

      await user.tab();
      await user.tab();
      expect(screen.getByRole('button', { name: CLEAR })).toHaveFocus();
      await user.keyboard('{Enter}');

      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(null);
      expect(screen.getByRole('combobox')).toHaveFocus();
    });

    it('wins over preventReselect', async () => {
      const onValueChange = vi.fn();
      const { user } = renderWithProviders(
        <Dropdown
          id="fruit"
          placeholder="Pick a fruit"
          options={options}
          value={apple}
          clearable
          preventReselect
          onValueChange={onValueChange}
        />,
      );

      await user.click(screen.getByRole('combobox'));
      await user.click(screen.getByRole('option', { name: 'Apple' }));

      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(null);
    });

    it('types the callback as nullable only when clearable', () => {
      const onPick = (value: OptionsType) => value.id;
      const onPickOrClear = (value: OptionsType | null) => value?.id;
      renderWithProviders(
        <>
          <Dropdown id="a" options={options} onValueChange={onPick} />
          <Dropdown
            id="b"
            options={options}
            clearable
            onValueChange={onPickOrClear}
          />
          {/* @ts-expect-error A clearable dropdown can emit null. */}
          <Dropdown id="c" options={options} clearable onValueChange={onPick} />
        </>,
      );

      expect(screen.getAllByRole('combobox')).toHaveLength(3);
    });

    it('shows no clear button while disabled', () => {
      renderWithProviders(
        <Dropdown
          id="fruit"
          placeholder="Pick a fruit"
          options={options}
          value={apple}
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
