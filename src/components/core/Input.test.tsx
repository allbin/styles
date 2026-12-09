import { afterEach, describe, expect, it, vi } from 'vitest';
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
    // The Swedish text once locale-config has `input.required_field_hint`,
    // the English default message until then.
    expect(
      screen.getByText(/^\((obligatoriskt fält|required field)\)$/),
    ).toHaveClass('sr-only');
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

  it('gives its tooltip an id of its own', async () => {
    const { user } = renderWithProviders(
      <Input id="name" label="Name" toolTip="Your full name" />,
    );

    await user.hover(screen.getByLabelText('Name'));
    const tooltip = await screen.findByRole('tooltip');

    expect(tooltip).toHaveAttribute('id', 'name-tooltip');
    expect(document.querySelectorAll('#name')).toHaveLength(1);
    expect(screen.getByLabelText('Name').tagName).toBe('INPUT');
  });

  it('accepts a string value for a cleared number field', () => {
    renderWithProviders(
      <Input id="count" label="Count" type="number" value="" readOnly />,
    );

    expect(screen.getByLabelText('Count')).toHaveValue(null);
  });

  it('does not accept textarea rows on a date field', () => {
    renderWithProviders(
      // @ts-expect-error rows only applies to the multiline type
      <Input id="day" label="Day" type="date" rows={2} />,
    );

    expect(screen.getByLabelText('Day')).toHaveAttribute('type', 'date');
  });

  describe('adornments', () => {
    // jsdom does not load Tailwind, so the rules behind the adornment's
    // pointer-events classes are added here as Tailwind generates them (with
    // `&` hex-escaped, which jsdom's selector engine needs).
    let style: HTMLStyleElement | undefined;
    const addPointerEventsCss = () => {
      style = document.createElement('style');
      style.textContent = String.raw`
        .pointer-events-none { pointer-events: none; }
        .\[\26 _button\]\:pointer-events-auto button { pointer-events: auto; }
        .\[\26 _a\]\:pointer-events-auto a { pointer-events: auto; }
      `;
      document.head.appendChild(style);
    };
    afterEach(() => style?.remove());

    it('lets clicks on an icon through but keeps buttons and links clickable', async () => {
      addPointerEventsCss();
      const onClear = vi.fn();
      const { user } = renderWithProviders(
        <Input
          id="search"
          label="Search"
          startAdornment={<svg data-testid="icon" />}
          endAdornment={
            <>
              <button type="button" onClick={onClear}>
                Clear
              </button>
              <a href="#help">Help</a>
            </>
          }
        />,
      );

      // The icon has no pointer events of its own, so a click lands on the field.
      await expect(user.click(screen.getByTestId('icon'))).rejects.toThrow(
        /pointer-events: none/,
      );

      await user.click(screen.getByRole('button', { name: 'Clear' }));
      expect(onClear).toHaveBeenCalledTimes(1);
      await user.click(screen.getByRole('link', { name: 'Help' }));
      expect(window.location.hash).toBe('#help');
    });
  });

  it('renders a datetime-local field with the temporal padding reset', async () => {
    const onChange = vi.fn();
    renderWithProviders(
      <Input
        id="starts"
        label="Starts"
        type="datetime-local"
        min="2026-01-01T00:00"
        value="2026-12-09T10:30"
        onChange={onChange}
      />,
    );

    const input = screen.getByLabelText('Starts');
    expect(input).toHaveAttribute('type', 'datetime-local');
    expect(input).toHaveAttribute('min', '2026-01-01T00:00');
    expect(input).toHaveValue('2026-12-09T10:30');
    expect(input).toHaveClass('[&::-webkit-datetime-edit-hour-field]:p-0');
  });

  it('accepts a node as its label', () => {
    renderWithProviders(
      <Input
        id="terms"
        label={
          <>
            Code from <a href="#sms">the SMS</a>
          </>
        }
      />,
    );

    expect(screen.getByLabelText('Code from the SMS')).toHaveAttribute(
      'id',
      'terms',
    );
    expect(screen.getByRole('link', { name: 'the SMS' })).toBeInTheDocument();
  });
});
